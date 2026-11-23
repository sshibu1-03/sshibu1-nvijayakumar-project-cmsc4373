import { AbstractView } from "./AbstractView.js";
import { currentUser } from "../Controller/firebase_auth.js";

// Read saved plans from the student's assignments.
export class StudyPlansView extends AbstractView {
    controller = null;
    assignments = [];
    courses = [];
    userId = null;
    loadError = "";
    selectedId = null;

    constructor(controller) {
        super();
        this.controller = controller;
    }

    async onMount() {
        if (!currentUser) return;
        this.userId = currentUser.uid;

        try {
            [this.assignments, this.courses] = await Promise.all([
                this.controller.getAssignments(this.userId),
                this.controller.getCourses(this.userId)
            ]);
            this.loadError = "";
        } catch (error) {
            console.error("Could not load study plans:", error);
            this.loadError =
                "Study plans could not be loaded. Check Firestore permissions.";
        }
    }

    async updateView() {
        const wrapper = document.createElement("div");

        const response = await fetch(
            "/view/templates/studyplans.html",
            { cache: "no-store" }
        );

        if (!response.ok) {
            throw new Error("Could not load studyplans.html");
        }

        wrapper.innerHTML = await response.text();
        return wrapper;
    }

    formatDate(value) {
        if (!value) return "No due date";

        const date = value?.toDate
            ? value.toDate()
            : new Date(value);

        return Number.isNaN(date.getTime())
            ? "No due date"
            : date.toLocaleDateString();
    }

    makeElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) element.className = className;
        if (text !== undefined) {
            element.textContent = String(text);
        }

        return element;
    }

    attachEvents() {
        const root = this.parentElement;
        const list = root.querySelector("#studyPlanList");
        const detail = root.querySelector("#studyPlanDetails");
        const search = root.querySelector("#studyPlanSearch");
        const errorBox = root.querySelector("#studyPlansMessage");
        const count = root.querySelector("#studyPlansCount");

        if (!list || !detail || !search || !errorBox || !count) {
            return;
        }

        if (!currentUser || currentUser.uid !== this.userId) {
            return;
        }

        if (this.loadError) {
            errorBox.textContent = this.loadError;
            errorBox.classList.remove("d-none");
            return;
        }

        const plans = this.assignments
            .filter(assignment =>
                assignment.aiPlan &&
                typeof assignment.aiPlan.summary === "string" &&
                Array.isArray(assignment.aiPlan.steps) &&
                assignment.aiPlan.steps.length > 0
            )
            .sort((a, b) =>
                String(a.title || "").localeCompare(
                    String(b.title || "")
                )
            );

        const coursesById = new Map(
            this.courses.map(course => [
                course.id,
                `${course.courseCode || ""} - ${course.courseName || ""}`.trim()
            ])
        );

        const requestedId = new URLSearchParams(
            location.search
        ).get("assignment");

        this.selectedId = plans.some(item => item.id === requestedId)
            ? requestedId
            : (plans[0]?.id || null);

        count.textContent =
            `${plans.length} saved ${plans.length === 1 ? "plan" : "plans"}`;

        const renderDetails = () => {
            detail.replaceChildren();

            const assignment = plans.find(
                item => item.id === this.selectedId
            );

            if (!assignment) {
                detail.append(this.makeElement(
                    "p",
                    "text-body-secondary mb-0",
                    "No study plan selected. Generate a plan from an assignment to see it here."
                ));
                return;
            }

            const plan = assignment.aiPlan;

            detail.append(this.makeElement(
                "h3",
                "h4 fw-semibold mb-1",
                assignment.title || "Untitled Assignment"
            ));

            detail.append(this.makeElement(
                "p",
                "small text-body-secondary mb-3",
                `${coursesById.get(assignment.courseId) || "Course unavailable"} · Due ${this.formatDate(assignment.dueDate)}`
            ));

            const summaryTitle = this.makeElement(
                "h4",
                "h6 fw-semibold",
                "Overview"
            );

            const summaryText = this.makeElement(
                "p",
                "mb-4 text-break",
                plan.summary
            );

            detail.append(summaryTitle, summaryText);

            detail.append(this.makeElement(
                "h4",
                "h6 fw-semibold mb-3",
                "Your study steps"
            ));

            const steps = this.makeElement(
                "ol",
                "ps-4 mb-0"
            );

            for (const step of plan.steps) {
                const item = this.makeElement(
                    "li",
                    "mb-3 ps-1"
                );

                item.append(this.makeElement(
                    "div",
                    "fw-semibold text-break",
                    step.title || "Study step"
                ));

                item.append(this.makeElement(
                    "p",
                    "mb-1 text-body-secondary text-break",
                    step.details || ""
                ));

                if (step.targetDate) {
                    item.append(this.makeElement(
                        "small",
                        "text-primary",
                        `Target date: ${step.targetDate}`
                    ));
                }

                steps.append(item);
            }

            detail.append(steps);

            if (
                Array.isArray(plan.analyzedFiles) &&
                plan.analyzedFiles.length
            ) {
                detail.append(this.makeElement(
                    "p",
                    "small text-body-secondary mt-3 mb-0 text-break",
                    `Used attachments: ${plan.analyzedFiles.join(", ")}`
                ));
            }
        };

        const renderList = () => {
            list.replaceChildren();

            const term = search.value.toLowerCase().trim();

            const visible = plans.filter(item =>
                String(item.title || "").toLowerCase().includes(term) ||
                String(coursesById.get(item.courseId) || "")
                    .toLowerCase()
                    .includes(term)
            );

            if (!visible.length) {
                list.append(this.makeElement(
                    "p",
                    "small text-body-secondary px-3 py-2 mb-0",
                    plans.length
                        ? "No matching study plans."
                        : "No saved study plans yet."
                ));
                return;
            }

            if (!visible.some(item => item.id === this.selectedId)) {
                this.selectedId = visible[0].id;
                renderDetails();
            }

            for (const assignment of visible) {
                const selected = assignment.id === this.selectedId;

                const button = this.makeElement(
                    "button",
                    `list-group-item list-group-item-action text-start ${selected ? "active" : ""}`
                );

                button.type = "button";

                button.setAttribute(
                    "aria-current",
                    selected ? "true" : "false"
                );

                button.append(this.makeElement(
                    "span",
                    "d-block fw-semibold text-break",
                    assignment.title || "Untitled Assignment"
                ));

                button.append(this.makeElement(
                    "small",
                    selected
                        ? "text-white"
                        : "text-body-secondary",
                    coursesById.get(assignment.courseId) ||
                        "Course unavailable"
                ));

                button.onclick = () => {
                    this.selectedId = assignment.id;
                    renderList();
                    renderDetails();
                };

                list.append(button);
            }
        };

        search.addEventListener("input", renderList);

        renderList();
        renderDetails();
    }

    async onLeave() {
        // The Router removes this view on navigation.
    }
}
