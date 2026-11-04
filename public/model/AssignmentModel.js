import {
    collection, doc, getDoc, getDocs, setDoc, updateDoc,
    deleteField, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

import { db } from "../Controller/firebase_db.js";

import {
    ref, uploadBytes, deleteObject, getBlob, getDownloadURL
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-storage.js";

import { storage } from "../Controller/firebase_storage.js";

export class AssignmentModel {

    // Each student has their own assignment collection.
    getCollection(uid) {
        return collection(db, "users", uid, "assignments");
    }

    getDocument(uid, assignmentId) {
        return doc(db, "users", uid, "assignments", assignmentId);
    }

    // Get the assignments belonging to the current student.
    async getAssignments(uid) {
        const snapshot = await getDocs(this.getCollection(uid));

        return snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
        }));
    }

    async getAssignment(uid, assignmentId) {
        const snapshot = await getDoc(
            this.getDocument(uid, assignmentId)
        );

        if (!snapshot.exists() || snapshot.data().uid !== uid) {
            throw new Error("Assignment not found for this account.");
        }

        return {
            id: snapshot.id,
            ...snapshot.data()
        };
    }

    // Read the saved Storage path, including older file URLs.
    getFilePath(uid, assignment) {
        let path = assignment.filePath;

        if (!path && assignment.fileURL) {
            const url = new URL(assignment.fileURL);

            const match = url.pathname.match(
                /^\/v0\/b\/([^/]+)\/o\/(.+)$/
            );

            if (
                url.protocol !== "https:" ||
                url.hostname !== "firebasestorage.googleapis.com" ||
                !match ||
                decodeURIComponent(match[1]) !== ref(storage).bucket
            ) {
                throw new Error("Unrecognized attachment URL.");
            }

            path = decodeURIComponent(match[2]);
        }

        if (!path) return null;

        if (!path.startsWith(`assignment_files/${uid}/`)) {
            throw new Error(
                "Attachment does not belong to this account."
            );
        }

        return path;
    }

    // Check file type and size before uploading.
    validateFile(file) {
        const allowed = [
            "application/pdf",
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        if (
            !allowed.includes(file.type) ||
            file.size > 5 * 1024 * 1024
        ) {
            throw new Error(
                "Choose a PDF or image smaller than 5 MB."
            );
        }
    }

    // Upload files into the student's assignment folder.
    async uploadFile(uid, assignmentId, file) {
        this.validateFile(file);

        const safeName = file.name
            .replace(/[^a-zA-Z0-9._-]/g, "_")
            .slice(-100);

        // Keep filenames unique when uploading or replacing.
        const uniqueName =
            `${Date.now()}_${Math.random().toString(36).slice(2)}_${safeName}`;

        // Folder structure: Student ID / Assignment ID / Filename
        const path =
            `assignment_files/${uid}/${assignmentId}/${uniqueName}`;

        await uploadBytes(
            ref(storage, path),
            file,
            { contentType: file.type }
        );

        return {
            fileName: file.name,
            fileType: file.type,
            filePath: path
        };
    }

    // Clean up an old file after it has been replaced.
    async deleteStoredFile(path) {
        if (!path) return false;

        try {
            await deleteObject(ref(storage, path));
            return false;

        } catch (error) {
            if (error.code === "storage/object-not-found") {
                return false;
            }

            console.warn("Storage cleanup failed:", error);
            return true;
        }
    }

    // Create a new assignment or update an existing assignment.
    async saveAssignment(uid, assignment, assignmentId = null) {
        const editing = Boolean(assignmentId);

        const documentRef = editing
            ? this.getDocument(uid, assignmentId)
            : doc(this.getCollection(uid));

        const previous = editing
            ? await this.getAssignment(uid, assignmentId)
            : null;

        const data = {
            uid,
            title: assignment.title.trim(),
            courseId: assignment.courseId,
            dueDate: assignment.dueDate,
            priority: assignment.priority,
            status: assignment.status,
            description: (assignment.description || "").trim()
        };

        let newPath = null;
        let oldPath = null;

        if (assignment.file) {
            oldPath = previous
                ? this.getFilePath(uid, previous)
                : null;

            const fileData = await this.uploadFile(
                uid,
                documentRef.id,
                assignment.file
            );

            newPath = fileData.filePath;

            Object.assign(data, fileData);

            // Clear the older URL when replacing an attachment.
            if (editing) {
                data.fileURL = deleteField();
            }
        }

        try {
            if (editing) {
                await updateDoc(documentRef, data);

            } else {
                await setDoc(documentRef, {
                    ...data,
                    createdAt: serverTimestamp()
                });
            }

        } catch (error) {
            // Remove the new upload if saving the assignment fails.
            if (newPath) {
                await this.deleteStoredFile(newPath);
            }

            throw error;
        }

        // Remove the old file only after the new file is saved.
        const cleanupWarning = Boolean(
            newPath &&
            oldPath &&
            oldPath !== newPath &&
            await this.deleteStoredFile(oldPath)
        );

        return {
            id: documentRef.id,
            cleanupWarning
        };
    }

    // Retrieve the attachment URL for viewing.
    async getAttachmentUrl(uid, assignmentId) {
        const assignment = await this.getAssignment(
            uid,
            assignmentId
        );

        const path = this.getFilePath(uid, assignment);

        if (!path) {
            throw new Error("This assignment has no attachment.");
        }

        return await getDownloadURL(ref(storage, path));
    }

    // Retrieve file data for downloading.
    async getAttachmentBlob(uid, assignmentId) {
        const assignment = await this.getAssignment(
            uid,
            assignmentId
        );

        const path = this.getFilePath(uid, assignment);

        if (!path) {
            throw new Error("This assignment has no attachment.");
        }

        const blob = await getBlob(
            ref(storage, path),
            5 * 1024 * 1024
        );

        return {
            blob,
            fileName: assignment.fileName || "attachment"
        };
    }

    // Delete the attachment without deleting the assignment.
    async removeAttachment(uid, assignmentId) {
        const assignment = await this.getAssignment(
            uid,
            assignmentId
        );

        const path = this.getFilePath(uid, assignment);

        if (!path) {
            return { cleanupWarning: false };
        }

        // Delete the actual file from Firebase Storage first.
        try {
            await deleteObject(ref(storage, path));

        } catch (error) {
            if (error.code !== "storage/object-not-found") {
                throw error;
            }
        }

        // Remove its reference from Firestore.
        await updateDoc(this.getDocument(uid, assignmentId), {
            fileName: deleteField(),
            fileType: deleteField(),
            filePath: deleteField(),
            fileURL: deleteField()
        });

        return { cleanupWarning: false };
    }
}
