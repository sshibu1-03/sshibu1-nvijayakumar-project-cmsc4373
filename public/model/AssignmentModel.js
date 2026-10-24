import {
    collection, doc, getDocs, addDoc, updateDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

import { db } from "../Controller/firebase_db.js";

import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-storage.js";
import { storage } from "../Controller/firebase_storage.js";

export class AssignmentModel {

    // Each student has a separate assignments collection.
    getCollection(uid) {
        return collection(db, "users", uid, "assignments");
    }

    async getAssignments(uid) {
        const snapshot = await getDocs(this.getCollection(uid));

        const assignments = snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
        }));

        // Soonest due date goes first
        return assignments.sort((a, b) =>
            // Firestore returns Timestamps; toMillis() turns them into numbers we can subtract
            a.dueDate.toMillis() - b.dueDate.toMillis() 
        );
    }

    // Upload a file to Storage under the student's uid and return its name and download URL.
    async uploadFile(uid, file) {
        const fileRef = ref(storage, `assignment_files/${uid}/${Date.now()}_${file.name}`);
        await uploadBytes(fileRef, file);
        return { fileName: file.name, fileURL: await getDownloadURL(fileRef) };
    }

    async saveAssignment(uid, assignment, assignmentId = null) {
        const data = {
            uid: uid,
            title: assignment.title.trim(),
            courseId: assignment.courseId,
            dueDate: assignment.dueDate,
            priority: assignment.priority,
            status: assignment.status,
            description: (assignment.description ?? "").trim()
        };

        // Only add file fields when a new file was picked, so editing without one keeps the old file.
        if (assignment.file) {
            Object.assign(data, await this.uploadFile(uid, assignment.file));
        }

        // Update an existing assignment or create a new one.
        if (assignmentId) {
            await updateDoc(
                doc(db, "users", uid, "assignments", assignmentId),
                data
            );
        } else {
            await addDoc(this.getCollection(uid), {
                ...data,
                createdAt: serverTimestamp()
            });
        }
    }
}
