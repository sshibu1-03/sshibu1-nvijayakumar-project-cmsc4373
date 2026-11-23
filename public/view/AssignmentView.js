import { AbstractView } from "./AbstractView.js";
import { currentUser } from "../Controller/firebase_auth.js";
import { ref, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-storage.js";
import { storage } from "../Controller/firebase_storage.js";

export class AssignmentView extends AbstractView {
    // instance variables
    controller = null;
    assignments = [];
    courses = [];
    userId = null;
    editingId = null;
    loadError = "";
    busyFiles = new Set();

    constructor(controller) {
        super();
        this.controller = controller;
    }

    getDate(value) {
        if (value?.toDate) return value.toDate();
        if (value instanceof Date) return value;
        return value ? new Date(value) : null;
    }

    dateForInput(value) {
        const date = this.getDate(value);
        if (!date || Number.isNaN(date.getTime())) return "";
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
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
            console.error("Loading assignments failed:", error);
            this.loadError =
                "Could not load assignments. Check Firebase permissions.";
        }
    }

    async updateView() {
        const wrapper = document.createElement("div");

        const response = await fetch(
            "/view/templates/assignments.html",
            { cache: "no-store" }
        );

        if (!response.ok) {
            throw new Error("Could not load assignments.html");
        }

        wrapper.innerHTML = await response.text();
        return wrapper;
    }

    showMessage(text, type = "danger", inModal = false) {
        const id = inModal
            ? "#assignmentSaveError"
            : "#assignmentMessage";

        const element = this.parentElement.querySelector(id);
        if (!element) return;

        element.className = `alert alert-${type}`;
        element.textContent = text;
        element.classList.toggle("d-none", !text);

        return element;
    }

    hasAttachment(assignment) {
        return Boolean(
            assignment?.attachments?.length ||
            assignment?.filePath ||
            assignment?.fileURL
        );
    }

    getAssignmentAttachments(assignment) {
        if (!assignment) return [];

        const attachments = Array.isArray(assignment.attachments)
            ? assignment.attachments
            : this.hasAttachment(assignment)
                ? [assignment]
                : [];

        return attachments.map(attachment => ({
            ...attachment,
            fileName: attachment.fileName || "Attached file",
            filePath: this.getAttachmentPath(assignment, attachment)
        }));
    }

    async refreshAssignments() {
        this.assignments =
            await this.controller.getAssignments(this.userId);

        this.renderAssignments();
    }

    showCurrentFile(assignment) {
        const root = this.parentElement;
        const section = root.querySelector("#currentFileSection");
        const list = root.querySelector("#currentFileList");

        if (!section || !list) return;

        const attachments = this.getAssignmentAttachments(assignment);
        section.classList.toggle("d-none", !attachments.length);
        list.replaceChildren();

        attachments.forEach(attachment => {
            const row = document.createElement("div");
            row.className =
                "d-flex flex-wrap justify-content-between align-items-center gap-2";

            const name = document.createElement("span");
            name.className = "small text-break";
            name.textContent = attachment.fileName;

            const buttons = document.createElement("div");
            buttons.className = "d-flex flex-wrap gap-2";

            this.addButton(
                buttons,
                "View",
                "outline-primary",
                () => this.onFileAction(
                    assignment.id,
                    "view",
                    attachment.filePath
                )
            );

            this.addButton(
                buttons,
                "Download",
                "outline-primary",
                () => this.onFileAction(
                    assignment.id,
                    "download",
                    attachment.filePath
                )
            );

            this.addButton(
                buttons,
                "Remove file",
                "outline-danger",
                () => this.onRemoveFile(
                    assignment.id,
                    attachment.filePath
                )
            );

            row.append(name, buttons);
            list.append(row);
        });
    }

    attachEvents() {
        const root = this.parentElement;
        const modal = root.querySelector("#assignmentModal");
        const courseFilter = root.querySelector("#courseFilter");
        const assignmentCourse = root.querySelector("#assignmentCourse");

        // Show only the current student's courses.
        this.courses.forEach(course => {
            const label =
                `${course.courseCode} - ${course.courseName}`;

            courseFilter.add(new Option(label, course.id));
            assignmentCourse.add(new Option(label, course.id));
        });

        assignmentCourse.disabled = this.courses.length === 0;

        const courseId = new URLSearchParams(
            location.search
        ).get("course");

        if (this.courses.some(course => course.id === courseId)) {
            courseFilter.value = courseId;
        }

        courseFilter.onchange =
            () => this.renderAssignments();

        root.querySelector("#statusFilter").onchange =
            () => this.renderAssignments();

        root.querySelector("#sortOrder").onchange =
            () => this.renderAssignments();

        // Prepare the form for adding or editing.
        modal.addEventListener("show.bs.modal", event => {
            const id = event.relatedTarget?.dataset.id;

            const assignment = this.assignments.find(
                item => item.id === id
            );

            this.editingId = assignment?.id || null;

            root.querySelector("#assignmentModalLabel").textContent =
                assignment ? "Edit Assignment" : "New Assignment";

            root.querySelector("#assignmentTitle").value =
                assignment?.title || "";

            assignmentCourse.value =
                assignment?.courseId ||
                courseFilter.value ||
                (this.courses.length === 1
                    ? this.courses[0].id
                    : "");

            root.querySelector("#assignmentDueDate").value =
                this.dateForInput(assignment?.dueDate);

            root.querySelector("#assignmentPriority").value =
                assignment?.priority || "Medium";

            root.querySelector("#assignmentStatus").value =
                assignment?.status || "Not Started";

            root.querySelector("#assignmentDescription").value =
                assignment?.description || "";

            root.querySelector("#assignmentFile").value = "";

            this.showCurrentFile(assignment);
            this.showMessage("", "danger", true);
        });

        modal.addEventListener("hidden.bs.modal", () => {
            this.editingId = null;
            root.querySelector("#assignmentFile").value = "";
        });

        root.querySelector("#saveAssignmentBtn").onclick =
            () => this.onSaveAssignment();

        if (this.loadError) {
            this.showMessage(this.loadError);
        }

        this.renderAssignments();

        if (
            new URLSearchParams(location.search).get("new") === "1"
        ) {
            bootstrap.Modal.getOrCreateInstance(modal).show();
        }
    }

    addButton(parent, text, style, onClick = null) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = `btn btn-sm btn-${style}`;
        button.textContent = text;

        if (onClick) {
            button.onclick = onClick;
        }

        parent.append(button);
        return button;
    }

    renderAssignments() {
        const root = this.parentElement;
        const list = root.querySelector("#assignmentList");

        if (
            !list ||
            !currentUser ||
            currentUser.uid !== this.userId
        ) return;

        list.replaceChildren();
        if (this.loadError) return;

        const courseId =
            root.querySelector("#courseFilter").value;

        const status =
            root.querySelector("#statusFilter").value;

        const order =
            root.querySelector("#sortOrder").value;

        const rank = {
            High: 0,
            Medium: 1,
            Low: 2
        };

        // Filter assignments by course and status.
        const items = this.assignments.filter(item =>
            (!courseId || item.courseId === courseId) &&
            (!status || item.status === status)
        );

        // Sort assignments by priority or due date.
        items.sort((a, b) => {
            const aDate =
                this.getDate(a.dueDate)?.getTime() ?? Infinity;

            const bDate =
                this.getDate(b.dueDate)?.getTime() ?? Infinity;

            if (order === "priority") {
                return (
                    (rank[a.priority] ?? 3) -
                    (rank[b.priority] ?? 3)
                ) || aDate - bDate;
            }

            return order === "latest"
                ? bDate - aDate
                : aDate - bDate;
        });

        if (!items.length) {
            const empty = document.createElement("p");

            empty.className =
                "text-body-secondary mb-0 py-2";

            empty.textContent = this.assignments.length
                ? "No assignments match these filters."
                : "No assignments yet.";

            list.append(empty);
            return;
        }

        const courseNames = new Map(
            this.courses.map(course => [
                course.id,
                course.courseCode
            ])
        );

        // Fixed columns keep filenames and buttons aligned.
        items.forEach(assignment => {
            const row = document.createElement("div");

            row.className =
                "row g-3 align-items-center py-3 border-bottom";

            const details = document.createElement("div");
            details.className = "col-12 col-lg-5";
            details.style.minWidth = "0";

            const title = document.createElement("h5");

            title.className =
                "h6 fw-semibold mb-1 text-break";

            title.textContent = assignment.title;

            const info = document.createElement("p");

            info.className =
                "small text-body-secondary mb-2";

            const due = this.getDate(assignment.dueDate);

            info.textContent =
                `${courseNames.get(assignment.courseId) || "Unknown course"} · ` +
                (due
                    ? `Due ${due.toLocaleDateString()}`
                    : "No due date");

            const priority = document.createElement("span");

            priority.className = `badge text-bg-${assignment.priority === "High" ? "danger" :
                assignment.priority === "Medium" ? "warning" :
                    "secondary"
                } me-2`;

            priority.textContent =
                assignment.priority || "Low";

            const state = document.createElement("span");

            state.className = `badge text-bg-${assignment.status === "Done" ? "success" :
                assignment.status === "In Progress" ? "primary" :
                    "secondary"
                }`;

            state.textContent =
                assignment.status || "Not Started";

            details.append(title, info, priority, state);

            // File controls use the same column on every row.
            const actionsColumn = document.createElement("div");

            actionsColumn.className = "col-12 col-lg-7";
            actionsColumn.style.minWidth = "0";

            const attachments =
                this.getAssignmentAttachments(assignment);

            if (attachments.length) {
                const filename = document.createElement("div");
                filename.className = "d-flex flex-column gap-2 mb-2";

                attachments.forEach(attachment => {
                    const fileRow = document.createElement("div");
                    fileRow.className =
                        "d-flex flex-wrap align-items-center gap-2";

                    const name = document.createElement("span");
                    name.className =
                        "small text-body-secondary text-break";
                    name.textContent = attachment.fileName;

                    this.addButton(
                        fileRow,
                        "View file",
                        "outline-primary",
                        () => this.onFileAction(
                            assignment.id,
                            "view",
                            attachment.filePath
                        )
                    );

                    this.addButton(
                        fileRow,
                        "Download",
                        "outline-primary",
                        () => this.onFileAction(
                            assignment.id,
                            "download",
                            attachment.filePath
                        )
                    );

                    this.addButton(
                        fileRow,
                        "Remove file",
                        "outline-danger",
                        () => this.onRemoveFile(
                            assignment.id,
                            attachment.filePath
                        )
                    );

                    fileRow.prepend(name);
                    filename.append(fileRow);
                });

                actionsColumn.append(filename);
            }

            const buttons = document.createElement("div");

            buttons.className =
                "d-flex flex-wrap align-items-center gap-2";

            const edit = this.addButton(
                buttons,
                "Edit",
                "outline-secondary"
            );

            edit.dataset.id = assignment.id;
            edit.dataset.bsToggle = "modal";
            edit.dataset.bsTarget = "#assignmentModal";

            const deleteButton = this.addButton(
                buttons,
                "Delete Assignment",
                "outline-danger",
                () => this.onDeleteAssignment(assignment.id)
            );

            actionsColumn.append(buttons);

            row.append(details, actionsColumn);
            list.append(row);
        });
    }

    fileError(error) {
        if (error?.code === "storage/object-not-found") {
            return "The file is missing from Storage. Edit this assignment to upload it again.";
        }

        if (error?.code === "storage/unauthorized") {
            return "Storage access denied. Check your login and Storage Rules.";
        }

        return error?.message ||
            "Could not access the attachment.";
    }

    // Resolve the saved path for both new and older attachments.
    getAttachmentPath(assignment, attachment = assignment) {
        let path = attachment?.filePath;

        if (!path && attachment?.fileURL) {
            const url = new URL(attachment.fileURL);

            const match = url.pathname.match(
                /^\/v0\/b\/([^/]+)\/o\/(.+)$/
            );

            if (
                url.protocol !== "https:" ||
                url.hostname !== "firebasestorage.googleapis.com" ||
                !match ||
                decodeURIComponent(match[1]) !== ref(storage).bucket
            ) {
                throw new Error("Unrecognized attachment URL.");
            }

            path = decodeURIComponent(match[2]);
        }

        if (
            !path ||
            !path.startsWith(
                `assignment_files/${this.userId}/${assignment.id}/`
            )
        ) {
            throw new Error(
                "Attachment not found for this assignment."
            );
        }

        return path;
    }

    async onFileAction(assignmentId, action, attachmentPath) {
        if (
            !currentUser ||
            currentUser.uid !== this.userId ||
            this.busyFiles.has(assignmentId)
        ) return;

        this.busyFiles.add(assignmentId);
        this.showMessage("");

        const inModal = this.parentElement
            .querySelector("#assignmentModal")
            .classList.contains("show");

        // Open the View tab during the click to avoid popup blocking.
        const tab = action === "view"
            ? window.open("", "_blank")
            : null;

        if (action === "view" && !tab) {
            this.showMessage(
                "Allow pop-ups to view this file.",
                "warning",
                inModal
            );

            this.busyFiles.delete(assignmentId);
            return;
        }

        if (tab) {
            tab.document.title = "Opening attachment";
            tab.document.body.textContent = "Opening file...";
        }

        try {
            if (action === "view") {
                const assignment = this.assignments.find(
                    a => a.id === assignmentId
                );

                if (!assignment) {
                    throw new Error(
                        "Assignment not found. Refresh the page."
                    );
                }

                const url = await getDownloadURL(
                    ref(
                        storage,
                        this.getAttachmentPath(assignment, {
                            filePath: attachmentPath
                        })
                    )
                );

                tab.location.replace(url);

            } else {
                // Download the file through Firebase Storage.
                const { blob, fileName } =
                    await this.controller.getAttachmentBlob(
                        this.userId,
                        assignmentId,
                        attachmentPath
                    );

                const url = URL.createObjectURL(blob);

                const link = document.createElement("a");

                link.href = url;
                link.download = fileName || "attachment";

                document.body.append(link);
                link.click();
                link.remove();

                setTimeout(
                    () => URL.revokeObjectURL(url),
                    60000
                );

                this.showMessage(
                    "Download started.",
                    "success",
                    inModal
                );
            }

        } catch (error) {
            if (tab && !tab.closed) {
                tab.close();
            }

            console.error("File action failed:", error);

            this.showMessage(
                this.fileError(error),
                "danger",
                inModal
            );

        } finally {
            this.busyFiles.delete(assignmentId);
        }
    }

    async onRemoveFile(assignmentId, attachmentPath) {
        if (
            !currentUser ||
            currentUser.uid !== this.userId ||
            this.busyFiles.has(assignmentId)
        ) return;

        const assignment = this.assignments.find(
            item => item.id === assignmentId
        );
        const attachment = this.getAssignmentAttachments(assignment)
            .find(item => item.filePath === attachmentPath);

        if (!attachment) return;

        if (!confirm(`Remove "${attachment.fileName}" from this assignment?`)) {
            return;
        }

        this.busyFiles.add(assignmentId);
        this.showMessage("");

        const inModal = this.parentElement
            .querySelector("#assignmentModal")
            .classList.contains("show");

        try {
            await this.controller.removeAttachment(
                this.userId,
                assignmentId,
                attachmentPath
            );

            try {
                await this.refreshAssignments();

            } catch (refreshError) {
                console.error(
                    "File removed; refresh failed:",
                    refreshError
                );

                const cached = this.assignments.find(
                    a => a.id === assignmentId
                );

                if (cached) {
                    if (Array.isArray(cached.attachments)) {
                        cached.attachments = cached.attachments.filter(
                            item => item.filePath !== attachmentPath
                        );
                    } else {
                        delete cached.filePath;
                        delete cached.fileURL;
                        delete cached.fileName;
                        delete cached.fileType;
                    }
                }

                this.renderAssignments();
                this.showCurrentFile(cached);

                this.showMessage(
                    "File removed, but the list could not reload. Refresh the page.",
                    "warning",
                    inModal
                );

                return;
            }

            if (this.editingId === assignmentId && inModal) {
                this.parentElement.querySelector(
                    "#assignmentFile"
                ).value = "";

                this.showCurrentFile(
                    this.assignments.find(
                        a => a.id === assignmentId
                    )
                );
            }

            this.showMessage(
                "Attachment removed.",
                "success",
                inModal
            );

        } catch (error) {
            console.error("Removing attachment failed:", error);

            this.showMessage(
                "Could not complete attachment removal. Refresh and try again.",
                "danger",
                inModal
            );

        } finally {
            this.busyFiles.delete(assignmentId);
        }
    }

    async onSaveAssignment() {
        if (!currentUser || currentUser.uid !== this.userId) {
            return;
        }

        const root = this.parentElement;

        const title = root.querySelector(
            "#assignmentTitle"
        ).value.trim();

        const courseId = root.querySelector(
            "#assignmentCourse"
        ).value;

        const date = root.querySelector(
            "#assignmentDueDate"
        ).value;

        const files = Array.from(
            root.querySelector("#assignmentFile").files || []
        );

        const button = root.querySelector(
            "#saveAssignmentBtn"
        );

        if (button.disabled) return;

        this.showMessage("", "danger", true);

        if (
            !title ||
            !date ||
            !this.courses.some(c => c.id === courseId)
        ) {
            this.showMessage(
                "Enter a title, course, and due date.",
                "danger",
                true
            );

            return;
        }

        const allowed = [
            "application/pdf",
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        const previous = this.assignments.find(
            item => item.id === this.editingId
        );
        const existingAttachmentCount =
            this.getAssignmentAttachments(previous).length;
        const tooManyAttachments =
            existingAttachmentCount + files.length > 5;
        const invalidFile = files.some(file =>
            !allowed.includes(file.type) ||
            file.size > 5 * 1024 * 1024
        );

        if (tooManyAttachments || invalidFile) {
            this.showMessage(
                "An assignment can have up to 5 PDF or image attachments, each smaller than 5 MiB.",
                "danger",
                true
            );
            return;
        }

        const assignment = {
            title,
            courseId,
            dueDate: new Date(date + "T00:00:00"),

            priority: root.querySelector(
                "#assignmentPriority"
            ).value,

            status: root.querySelector(
                "#assignmentStatus"
            ).value,

            description: root.querySelector(
                "#assignmentDescription"
            ).value,

            files
        };

        // Include the generated AI plan when saving this assignment.
        const stagedPlan = root.querySelector("#assignmentModal")?.__studyFlowAIPlan;

        if (stagedPlan) {
            assignment.aiPlan = stagedPlan;
        }

        button.disabled = true;

        try {
            const result = await this.controller.saveAssignment(
                this.userId,
                assignment,
                this.editingId
            );

            bootstrap.Modal.getOrCreateInstance(
                root.querySelector("#assignmentModal")
            ).hide();

            try {
                await this.refreshAssignments();

                this.showMessage(
                    result.cleanupWarning
                        ? "Assignment saved, but old Storage cleanup needs attention."
                        : "Assignment saved.",
                    result.cleanupWarning
                        ? "warning"
                        : "success"
                );

            } catch (error) {
                console.error(
                    "Assignment saved; refresh failed:",
                    error
                );

                this.showMessage(
                    "Assignment saved. Refresh the page to update the list.",
                    "warning"
                );
            }

        } catch (error) {
            console.error("Saving assignment failed:", error);

            this.showMessage(
                this.fileError(error),
                "danger",
                true
            );

        } finally {
            button.disabled = false;
        }
    }

    async onLeave() {
        console.log("AssignmentView.onLeave() called");
    }

    async onDeleteAssignment(assignmentId) {
        const assignment = this.assignments.find(
            item => item.id === assignmentId
        );

        if (!assignment) return;

        if (!confirm(`Are you sure you want to permanently delete "${assignment.title}"?`)) {
            return;
        }

        try {
            const result = await this.controller.deleteAssignment(
                this.userId,
                assignmentId
            );

            // If the assignment list fails to refresh, show error messages
            try {
                await this.refreshAssignments();
            } catch (error) {
                console.error("Assignment deleted; list refresh failed:", error);
                this.showMessage(
                    "Assignment deleted, but the list could not reload. Refresh the page.",
                    "warning"
                );
                return;
            }

            // Warn if Firebase Storage couldn't delete one or more attached files.
            this.showMessage(
                result.cleanupWarning
                    ? "Assignment deleted, but one or more attached files could not be removed."
                    : "Assignment deleted.",
                result.cleanupWarning ? "warning" : "success"
            );
        } catch (error) {
            console.error("Deleting assignment failed:", error);
            this.showMessage("Could not delete the assignment. Please try again.");
        }
    }
}
