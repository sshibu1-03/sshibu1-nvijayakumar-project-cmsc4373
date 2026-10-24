import { AssignmentModel } from "../model/AssignmentModel.js";
import { CourseModel } from "../model/CourseModel.js";

export class AssignmentController {
    // instance variables
    model = null;
    courseModel = null;
    view = null;

    constructor() {
        this.model = new AssignmentModel();
        this.courseModel = new CourseModel();
    }

    setView(view) {
        this.view = view;
    }

    // Later: handle assignment saving, editing, and progress updates.
    // File uploads and AI generation will also be added later.

    async getAssignments(uid) {
        return await this.model.getAssignments(uid);
    }

    // Used to fill the course dropdown in the assignment form
    async getCourses(uid) {
        return await this.courseModel.getCourses(uid);
    }


    async saveAssignment(uid, assignment, assignmentId = null) {
        await this.model.saveAssignment(uid, assignment, assignmentId);
    }
}
