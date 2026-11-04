import {
    collection, doc, getDocs, addDoc, updateDoc, serverTimestamp, deleteDoc
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

import { db } from "../Controller/firebase_db.js";

export class CourseModel {

    // Each student has a separate courses collection.
    getCollection(uid) {
        return collection(db, "users", uid, "courses");
    }

    async getCourses(uid) {
        const snapshot = await getDocs(this.getCollection(uid));

        const courses = snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
        }));

        return courses.sort((a, b) =>
            a.courseCode.localeCompare(b.courseCode)
        );
    }

    async saveCourse(uid, course, courseId = null) {
        const data = {
            uid: uid,
            courseName: course.courseName.trim(),
            courseCode: course.courseCode.trim(),
            semester: course.semester.trim()
        };

        // Update an existing course or create a new one.
        if (courseId) {
            await updateDoc(
                doc(db, "users", uid, "courses", courseId),
                data
            );
        } else {
            await addDoc(this.getCollection(uid), {
                ...data,
                createdAt: serverTimestamp()
            });
        }
    }

    async deleteCourse(uid, courseId) {
        await deleteDoc(doc(db, "users", uid, "courses", courseId));
    }
}
