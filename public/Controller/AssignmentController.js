import { AssignmentModel } from "../model/AssignmentModel.js";

export class AssignmentController {
    // instance variables
    model = null;
    view = null;

    constructor() {
        this.model = new AssignmentModel();
    }

    setView(view) {
        this.view = view;
    }

    // Later: handle assignment saving, editing, and progress updates.
    // File uploads and AI generation will also be added later.
}
