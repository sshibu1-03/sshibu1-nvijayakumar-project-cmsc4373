import { AbstractView } from "./AbstractView.js";
import { currentUser } from "../Controller/firebase_auth.js";

export class AssignmentView extends AbstractView {
    // instance variables
    controller = null;

    constructor(controller) {
        super();
        this.controller = controller;
    }

    async onMount() {
        // Only logged-in students can access this view.
        if (!currentUser) {
            this.parentElement.innerHTML = '<h1>Access Denied</h1>';
            return;
        }

        console.log("AssignmentView.onMount() called");
    }

    async updateView() {
        console.log("AssignmentView.updateView() called");

        const viewWrapper = document.createElement("div");

        // Load the Assignments Bootstrap template.
        const response = await fetch("/view/templates/assignments.html", {
            cache: "no-store"
        });

        viewWrapper.innerHTML = await response.text();

        return viewWrapper;
    }

    attachEvents() {
        // Bootstrap opens the modal; reload course options each time it opens
        const modal = document.getElementById("assignmentModal");
        // Load courses, then fill the form for Edit or clear it for New.
        modal.addEventListener("show.bs.modal", async (event) => {
            await this.loadCourseOptions();

            const id = event.relatedTarget?.dataset.id;
            const a = this.assignments?.find(item => item.id === id);
            this.editingId = a ? a.id : null;

            document.getElementById("assignmentModalLabel").textContent = a ? "Edit Assignment" : "New Assignment";
            document.getElementById("assignmentTitle").value = a?.title ?? "";
            document.getElementById("assignmentCourse").value = a?.courseId ?? "";
            // en-CA gives YYYY-MM-DD in the user's local timezone (toISOString uses UTC, which can shift the date)
            document.getElementById("assignmentDueDate").value = a ? a.dueDate.toDate().toLocaleDateString("en-CA") : "";
            document.getElementById("assignmentPriority").value = a?.priority ?? "Medium";
            document.getElementById("assignmentStatus").value = a?.status ?? "Not Started";
            document.getElementById("assignmentDescription").value = a?.description ?? "";
            document.getElementById("assignmentFile").value = "";
        });

        // Save the assignment to Firestore when the Save button is clicked
        const saveBtn = document.getElementById("saveAssignmentBtn");
        saveBtn.addEventListener("click", () => this.onSaveAssignment());

        // Shows the list of assignments when the page loads
        this.renderAssignments();
    }

    async renderAssignments() {
        const list = document.getElementById("assignmentList");

        const assignments = await this.controller.getAssignments(currentUser.uid);
        this.assignments = assignments;

        const courses = await this.controller.getCourses(currentUser.uid);

        // Look up course names by id so each assignment can show its course.
        const courseNames = {};
        courses.forEach(course => courseNames[course.id] = course.courseCode);

        list.innerHTML = "";

        if (assignments.length === 0) {
            list.innerHTML = '<div class="card shadow-sm"><div class="card-body p-4 text-body-secondary">No assignments yet.</div></div>';
            return;
        }

        assignments.forEach(a => {
            const card = document.createElement("div");
            card.className = "card shadow-sm mb-3";
            card.innerHTML = `
            <div class="card-body">
                <h5 class="card-title"></h5>
                <p class="mb-1 text-body-secondary course"></p>
                <p class="mb-0 small details"></p>
                <button type="button" class="btn btn-sm btn-outline-secondary mt-2 edit-btn"
                    data-bs-toggle="modal" data-bs-target="#assignmentModal">Edit</button>
            </div>`;

            // textContent (not innerHTML) so user-typed text can't inject HTML.
            card.querySelector(".card-title").textContent = a.title;
            card.querySelector(".course").textContent = courseNames[a.courseId] || "Unknown course";
            card.querySelector(".details").textContent =
                `Due ${a.dueDate.toDate().toLocaleDateString()} · ${a.priority} · ${a.status}`;
            card.querySelector(".edit-btn").dataset.id = a.id;

            list.appendChild(card);
        });
    }

    async onSaveAssignment() {
        const title = document.getElementById("assignmentTitle").value;
        const courseId = document.getElementById("assignmentCourse").value;
        const dateValue = document.getElementById("assignmentDueDate").value;

        // Required fields check (the button isn't a form submit, so HTML "required" won't stop it).
        if (!title.trim() || !courseId || !dateValue) {
            alert("Please fill in the title, course, and due date.");
            return;
        }

        const assignment = {
            title: title,
            courseId: courseId,
            dueDate: new Date(dateValue + "T00:00"), // local time, not UTC
            priority: document.getElementById("assignmentPriority").value,
            status: document.getElementById("assignmentStatus").value,
            description: document.getElementById("assignmentDescription").value,
            file: document.getElementById("assignmentFile").files[0] ?? null
        };

        await this.controller.saveAssignment(currentUser.uid, assignment, this.editingId);
        this.renderAssignments(); // refreshes assignment list view after saving

        // Close the modal after saving.
        bootstrap.Modal.getInstance(document.getElementById("assignmentModal")).hide();
    }

    async loadCourseOptions() {
        const select = document.getElementById("assignmentCourse");

        // Reset to just the placeholder and clear courses from last time the modal opened
        // to prevent duplicates on reopen
        select.length = 1;
        select.value = "";

        const courses = await this.controller.getCourses(currentUser.uid);

        courses.forEach(course => {
            select.add(new Option(`${course.courseCode} - ${course.courseName}`, course.id));
        });

        // The dropdown gets enabled only if there are courses to pick
        select.disabled = courses.length === 0;
    }

    async onLeave() {
        console.log("AssignmentView.onLeave() called");
    }
}