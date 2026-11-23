import { currentUser } from "../Controller/firebase_auth.js";
import { AIPlanController } from "../Controller/AIPlanController.js";

// Attach AI controls whenever the assignment modal opens.
export function initializeAIPlanUI() {
    const controller = new AIPlanController();
    let session = 0;

    document.addEventListener("show.bs.modal", async event => {
        if (event.target.id !== "assignmentModal") return;

        const modal = event.target;
        const assignmentId =
            event.relatedTarget?.dataset.id || null;

        const uid = currentUser?.uid;
        const openedSession = ++session;

        const element = id => modal.querySelector("#" + id);

        const generateButton = element("generatePlanBtn");
        const status = element("aiPlanStatus");
        const summary = element("aiPlanSummary");
        const stepsList = element("aiPlanSteps");

        if (
            !generateButton ||
            !status ||
            !summary ||
            !stepsList
        ) {
            return;
        }

        let savedAssignment = null;
        let pendingPlan = null;
        let currentPlan = null;
        let busy = "";
        let generatedFor = "";

        modal.__studyFlowAIPlan = null;

        const stillOpen = () =>
            session === openedSession &&
            currentUser?.uid === uid;

        function getDraft() {
            const value = id => element(id)?.value || "";

            const courseSelect = element("assignmentCourse");

            return {
                title: value("assignmentTitle").trim(),

                courseId: value("assignmentCourse"),

                courseName:
                    courseSelect?.selectedOptions[0]
                        ?.textContent?.trim() || "",

                dueDate: value("assignmentDueDate"),

                priority: value("assignmentPriority"),

                status: value("assignmentStatus"),

                description: value("assignmentDescription").trim(),

                files: Array.from(
                    element("assignmentFile")?.files || []
                )
            };
        }

        function fingerprint(draft) {
            return JSON.stringify({
                title: draft.title,
                courseId: draft.courseId,
                dueDate: draft.dueDate,
                priority: draft.priority,
                status: draft.status,
                description: draft.description,

                files: draft.files.map(file => [
                    file.name,
                    file.size,
                    file.lastModified
                ])
            });
        }

        function setStatus(text, type = "secondary") {
            status.className =
                `small text-${type} mb-3`;

            status.textContent = text;
        }

        function setButton(button, label, loading = false) {
            button.replaceChildren();

            if (loading) {
                const spinner = document.createElement("span");

                spinner.className =
                    "spinner-border spinner-border-sm me-2";

                spinner.setAttribute(
                    "aria-hidden",
                    "true"
                );

                button.append(spinner);
            }

            button.append(document.createTextNode(label));
        }

        function render(plan = currentPlan) {
            currentPlan = plan;

            summary.textContent =
                plan?.summary || "No AI study plan saved yet.";

            stepsList.replaceChildren();

            for (
                const step of Array.isArray(plan?.steps)
                    ? plan.steps
                    : []
            ) {
                const item = document.createElement("li");
                item.className = "mb-3";

                const heading = document.createElement("strong");
                heading.textContent = step.title;

                const details = document.createElement("p");
                details.className =
                    "small text-body-secondary mb-0";

                details.textContent = step.details;

                item.append(heading, details);

                if (step.targetDate) {
                    const date = document.createElement("small");

                    date.className =
                        "d-block text-primary";

                    date.textContent =
                        `Target: ${step.targetDate}`;

                    item.append(date);
                }

                stepsList.append(item);
            }

            generateButton.disabled =
                Boolean(busy) || !uid;

            setButton(
                generateButton,

                busy === "generate"
                    ? "Generating..."
                    : plan
                        ? "Regenerate AI Plan"
                        : "Generate AI Plan",

                busy === "generate"
            );
        }

        // Clear an unsaved plan if the assignment changes.
        function invalidateOnChange() {
            if (
                !stillOpen() ||
                !generatedFor ||
                !pendingPlan
            ) {
                return;
            }

            if (fingerprint(getDraft()) === generatedFor) {
                return;
            }

            pendingPlan = null;
            modal.__studyFlowAIPlan = null;
            generatedFor = "";

            render(savedAssignment?.aiPlan || null);

            setStatus(
                "Assignment details changed. Generate a new plan to match them.",
                "secondary"
            );
        }

        modal.addEventListener(
            "input",
            invalidateOnChange
        );

        modal.addEventListener(
            "change",
            invalidateOnChange
        );

        modal.addEventListener(
            "hidden.bs.modal",
            () => {
                modal.removeEventListener(
                    "input",
                    invalidateOnChange
                );

                modal.removeEventListener(
                    "change",
                    invalidateOnChange
                );
            },
            { once: true }
        );

        render(null);

        setStatus(
            assignmentId
                ? "Loading the saved study plan..."
                : "Fill out the assignment and click Generate AI Plan. You can save both together."
        );

        // Generate works for new and existing assignments.
        generateButton.onclick = async () => {
            if (!stillOpen() || busy) return;

            const draft = getDraft();

            if (
                !draft.title ||
                !draft.courseId ||
                !draft.dueDate
            ) {
                setStatus(
                    "Enter the title, course, and due date before generating.",
                    "danger"
                );

                return;
            }

            const startFingerprint = fingerprint(draft);

            busy = "generate";

            render();

            setStatus(
                "Gemini is preparing your study plan...",
                "primary"
            );

            try {
                const plan =
                    await controller.generatePlan(
                        uid,
                        draft,
                        assignmentId
                    );

                if (!stillOpen()) return;

                if (
                    fingerprint(getDraft()) !==
                    startFingerprint
                ) {
                    setStatus(
                        "Details changed during generation. Generate again.",
                        "danger"
                    );

                    return;
                }

                pendingPlan = plan;
                generatedFor = startFingerprint;

                // Save Assignment also saves the generated plan.
                modal.__studyFlowAIPlan = plan;

                render(plan);

                setStatus(
                    `Plan ready (${plan.analyzedFiles.length} file(s) analyzed). ` +
                    "Click Save Assignment to keep the assignment and plan.",
                    "success"
                );

            } catch (error) {
                console.error(
                    "Generating AI plan failed:",
                    error
                );

                if (stillOpen()) {
                    setStatus(
                        error.message ||
                            "AI generation failed.",
                        "danger"
                    );
                }

            } finally {
                busy = "";

                if (stillOpen()) {
                    render();
                }
            }
        };

        // Load an existing plan from Firestore when editing.
        if (uid && assignmentId) {
            try {
                savedAssignment =
                    await controller.getAssignment(
                        uid,
                        assignmentId
                    );

                if (!stillOpen()) return;

                if (!pendingPlan) {
                    render(savedAssignment.aiPlan || null);

                    setStatus(
                        savedAssignment.aiPlan
                            ? "Saved plan loaded. You can regenerate it."
                            : "Generate a plan using the current assignment details."
                    );
                }

            } catch (error) {
                console.warn(
                    "Could not load saved AI plan:",
                    error
                );

                if (stillOpen()) {
                    setStatus(
                        "You can generate a plan. Existing plan could not be loaded.",
                        "danger"
                    );
                }
            }
        }
    });

    document.addEventListener(
        "hidden.bs.modal",
        event => {
            if (event.target.id === "assignmentModal") {
                session++;
                event.target.__studyFlowAIPlan = null;
            }
        }
    );
}
