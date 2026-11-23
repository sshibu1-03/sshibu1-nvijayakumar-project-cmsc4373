import { AIPlanModel } from "../model/AIPlanModel.js";

export class AIPlanController {
    constructor() {
        this.model = new AIPlanModel();
    }

    async getAssignment(uid, assignmentId) {
        return this.model.getAssignment(uid, assignmentId);
    }

    async generatePlan(uid, draft, assignmentId = null) {
        return this.model.generatePlan(uid, draft, assignmentId);
    }

    async savePlan(uid, assignmentId, plan) {
        return this.model.savePlan(uid, assignmentId, plan);
    }
}
