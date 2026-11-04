import { CourseModel } from "../model/CourseModel.js";
import { AssignmentModel } from "../model/AssignmentModel.js";

export class CourseController {
    model = null;
    view = null;

    constructor() {
        this.model = new CourseModel();
        this.assignmentModel = new AssignmentModel();
    }

    setView(view) {
        this.view = view;
    }

    async getCourses(uid) {
        return await this.model.getCourses(uid);
    }

    async saveCourse(uid, course, courseId) {
        await this.model.saveCourse(uid, course, courseId);
    }

    async getAssignments(uid) {
        return await this.assignmentModel.getAssignments(uid);
    }

    async deleteCourse(uid, courseId) {
        const assignments = await this.assignmentModel.getAssignments(uid);

        if (assignments.some(item => item.courseId === courseId)) {
            throw new Error("Cannot delete a course that has assignments.");
        }

        return await this.model.deleteCourse(uid, courseId);
    }
}
