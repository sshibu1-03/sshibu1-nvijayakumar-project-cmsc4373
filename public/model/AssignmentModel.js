import {
    collection, doc, getDoc, getDocs, setDoc, updateDoc,
    deleteField, serverTimestamp, deleteDoc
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
    getFilePath(uid, attachment, assignmentId = null) {
        let path = attachment.filePath;

        if (!path && attachment.fileURL) {
            const url = new URL(attachment.fileURL);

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

        if (
            assignmentId &&
            !path.startsWith(
                `assignment_files/${uid}/${assignmentId}/`
            )
        ) {
            throw new Error(
                "Attachment does not belong to this assignment."
            );
        }

        return path;
    }

    getAttachments(uid, assignment) {
        if (Array.isArray(assignment.attachments)) {
            return assignment.attachments.map(attachment => {
                if (!attachment || typeof attachment !== "object") {
                    throw new Error("Invalid assignment attachment.");
                }

                const filePath = this.getFilePath(
                    uid,
                    attachment,
                    assignment.id
                );

                if (!filePath) {
                    throw new Error("Assignment attachment has no file.");
                }

                return { ...attachment, filePath };
            });
        }

        const filePath = this.getFilePath(
            uid,
            assignment,
            assignment.id
        );

        return filePath
            ? [{
                fileName: assignment.fileName || "Attached file",
                fileType: assignment.fileType || "",
                filePath
            }]
            : [];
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

        // Keep filenames unique across uploads.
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

    // Delete a stored attachment, reporting whether cleanup failed.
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

        const existingAttachments = previous
            ? this.getAttachments(uid, previous)
            : [];

        const files = assignment.files ??
            (assignment.file ? [assignment.file] : []);

        if (!Array.isArray(files)) {
            throw new Error("Attachments must be provided as a file list.");
        }

        if (files.length && existingAttachments.length + files.length > 5) {
            throw new Error("An assignment can have up to 5 attachments.");
        }

        files.forEach(file => this.validateFile(file));

        const data = {
            uid,
            title: assignment.title.trim(),
            courseId: assignment.courseId,
            dueDate: assignment.dueDate,
            priority: assignment.priority,
            status: assignment.status,
            description: (assignment.description || "").trim()
        };

        // Preserve an AI study plan when one is provided.
        if (assignment.aiPlan) {
            data.aiPlan = {
                ...assignment.aiPlan,
                savedAt: serverTimestamp()
            };
        }

        const uploadedAttachments = [];

        try {
            for (const file of files) {
                uploadedAttachments.push(
                    await this.uploadFile(uid, documentRef.id, file)
                );
            }

            data.attachments = [
                ...existingAttachments,
                ...uploadedAttachments
            ];

            if (editing) {
                await updateDoc(documentRef, {
                    ...data,
                    fileName: deleteField(),
                    fileType: deleteField(),
                    filePath: deleteField(),
                    fileURL: deleteField()
                });

            } else {
                await setDoc(documentRef, {
                    ...data,
                    createdAt: serverTimestamp()
                });
            }

        } catch (error) {
            // Remove any new uploads if a later upload or save fails.
            const cleanupWarnings = await Promise.all(
                uploadedAttachments.map(item =>
                    this.deleteStoredFile(item.filePath)
                )
            );

            if (cleanupWarnings.some(Boolean)) {
                console.warn(
                    "One or more new attachments could not be cleaned up."
                );
            }

            throw error;
        }

        return {
            id: documentRef.id,
            cleanupWarning: false
        };
    }

    // Retrieve the attachment URL for viewing.
    async getAttachmentUrl(uid, assignmentId, attachmentPath = null) {
        const assignment = await this.getAssignment(
            uid,
            assignmentId
        );

        const attachments = this.getAttachments(uid, assignment);
        const attachment = attachmentPath
            ? attachments.find(item => item.filePath === attachmentPath)
            : attachments[0];

        if (!attachment) {
            throw new Error("Assignment attachment not found.");
        }

        return await getDownloadURL(ref(storage, attachment.filePath));
    }

    // Retrieve file data for downloading.
    async getAttachmentBlob(uid, assignmentId, attachmentPath = null) {
        const assignment = await this.getAssignment(
            uid,
            assignmentId
        );

        const attachments = this.getAttachments(uid, assignment);
        const attachment = attachmentPath
            ? attachments.find(item => item.filePath === attachmentPath)
            : attachments[0];

        if (!attachment) {
            throw new Error("Assignment attachment not found.");
        }

        const blob = await getBlob(
            ref(storage, attachment.filePath),
            5 * 1024 * 1024
        );

        return {
            blob,
            fileName: attachment.fileName || "attachment"
        };
    }

    // Delete the attachment without deleting the assignment.
    async removeAttachment(uid, assignmentId, attachmentPath = null) {
        const assignment = await this.getAssignment(
            uid,
            assignmentId
        );

        const attachments = this.getAttachments(uid, assignment);
        const attachment = attachmentPath
            ? attachments.find(item => item.filePath === attachmentPath)
            : attachments[0];

        if (!attachment) {
            return { cleanupWarning: false };
        }

        // Keep the Firestore reference if Storage refuses to delete the file.
        try {
            await deleteObject(ref(storage, attachment.filePath));
        } catch (error) {
            if (error.code !== "storage/object-not-found") {
                throw error;
            }
        }

        await updateDoc(this.getDocument(uid, assignmentId), {
            attachments: attachments.filter(
                item => item.filePath !== attachment.filePath
            ),
            fileName: deleteField(),
            fileType: deleteField(),
            filePath: deleteField(),
            fileURL: deleteField()
        });

        return { cleanupWarning: false };
    }

    async deleteAssignment(uid, assignmentId) {
        const assignment = await this.getAssignment(uid, assignmentId);
        const attachments = this.getAttachments(uid, assignment);

        await deleteDoc(this.getDocument(uid, assignmentId));

        const cleanupWarnings = await Promise.all(
            attachments.map(item =>
                this.deleteStoredFile(item.filePath)
            )
        );

        return {
            cleanupWarning: cleanupWarnings.some(Boolean)
        }
    }
}
