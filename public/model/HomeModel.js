import { AssignmentModel } from "./AssignmentModel.js";
import { CourseModel } from "./CourseModel.js";

export class HomeModel {
    assignmentModel = null;
    courseModel = null;

    constructor() {
        this.assignmentModel = new AssignmentModel();
        this.courseModel = new CourseModel();
    }

    // Convert Firestore Timestamps to JavaScript dates.
    getDate(value) {
        if (value?.toDate) return value.toDate();
        if (value instanceof Date) return value;
        return value ? new Date(value) : null;
    }

    async getDashboard(uid) {
        // Get the signed-in student's assignments and courses.
        const [assignments, courses] = await Promise.all([
            this.assignmentModel.getAssignments(uid),
            this.courseModel.getCourses(uid)
        ]);

        const courseNames = new Map(
            courses.map(course => [course.id, course.courseCode])
        );

        // Find assignments due within the next seven days.
        const today = new Date();
        const start = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );

        const end = new Date(start);
        end.setDate(end.getDate() + 7);

        const upcoming = assignments.filter(assignment => {
            const dueDate = this.getDate(assignment.dueDate);

            return assignment.status !== "Done" && dueDate &&
                dueDate >= start && dueDate < end;
        });

        return {
            upcomingCount: upcoming.length,

            inProgressCount: assignments.filter(
                a => a.status === "In Progress"
            ).length,

            completedCount: assignments.filter(
                a => a.status === "Done"
            ).length,

            upcoming: upcoming.map(assignment => ({
                ...assignment,
                courseCode: courseNames.get(assignment.courseId)
                    || "Course unavailable",
                dueDateValue: this.getDate(assignment.dueDate)
            }))
        };
    }

    reset() {
        // Dashboard data is loaded again when the user signs in.
    }
}
