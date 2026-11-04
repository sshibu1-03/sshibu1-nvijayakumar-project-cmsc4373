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

    async getAssignments(uid) {
        return await this.model.getAssignments(uid);
    }

    async deleteAssignment(uid, assignmentId) {
        return await this.model.deleteAssignment(uid, assignmentId);
    }

    async getCourses(uid) {
        return await this.courseModel.getCourses(uid);
    }

    async saveAssignment(uid, assignment, assignmentId = null) {
        return await this.model.saveAssignment(
            uid, assignment, assignmentId
        );
    }

    async getAttachmentUrl(uid, assignmentId, attachmentPath) {
        return await this.model.getAttachmentUrl(
            uid, assignmentId, attachmentPath
        );
    }

    async getAttachmentBlob(uid, assignmentId, attachmentPath) {
        return await this.model.getAttachmentBlob(
            uid, assignmentId, attachmentPath
        );
    }

    async removeAttachment(uid, assignmentId, attachmentPath) {
        return await this.model.removeAttachment(
            uid, assignmentId, attachmentPath
        );
    }
}
