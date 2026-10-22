
import { CourseModel } from "../model/CourseModel.js";

export class CourseController {
    model = null;
    view = null;

    constructor() {
        this.model = new CourseModel();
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
}
