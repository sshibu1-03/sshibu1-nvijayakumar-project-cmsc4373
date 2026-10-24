import {
    collection, doc, getDocs, addDoc, updateDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

import { db } from "../Controller/firebase_db.js";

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
