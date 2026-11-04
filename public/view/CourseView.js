import { AbstractView } from "./AbstractView.js";
import { currentUser } from "../Controller/firebase_auth.js";

export class CourseView extends AbstractView {
    // instance variables
    controller = null;
    courses = [];
    courseId = null;
    userId = null;
    loadError = "";

    constructor(controller) {
        super();
        this.controller = controller;
    }

    async onMount() {
        if (!currentUser) return;

        // Load courses for the signed-in student.
        this.userId = currentUser.uid;

        try {
            this.courses = await this.controller.getCourses(this.userId);
            this.loadError = "";

        } catch (error) {
            console.error("Error loading courses:", error);

            this.loadError =
                "Could not load courses. Check Firestore and its rules.";
        }
    }

    async updateView() {
        const viewWrapper = document.createElement("div");

        const response = await fetch("/view/templates/courses.html", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Could not load courses.html");
        }

        viewWrapper.innerHTML = await response.text();

        return viewWrapper;
    }

    showCourses() {
        const list = this.parentElement.querySelector("#courseList");
        const template = this.parentElement.querySelector("#courseCardTemplate");
        const message = this.parentElement.querySelector("#courseMessage");

        if (!list || !template || !message) return;
        if (!currentUser || currentUser.uid !== this.userId) return;

        list.replaceChildren();

        message.classList.toggle("d-none", !this.loadError);
        message.textContent = this.loadError;

        if (this.loadError) return;

        if (this.courses.length === 0) {
            const empty = document.createElement("p");

            empty.className = "col-12 text-body-secondary";
            empty.textContent =
                "No courses yet. Select Add Course to get started.";

            list.append(empty);
            return;
        }

        // Create a Bootstrap card for each saved course.
        this.courses.forEach(course => {
            const card = template.content.firstElementChild.cloneNode(true);

            card.querySelector(".course-code").textContent =
                course.courseCode;

            card.querySelector(".course-name").textContent =
                course.courseName;

            card.querySelector(".course-semester").textContent =
                course.semester;

            // Edit uses the selected course ID.
            card.querySelector(".edit-course-button").dataset.courseId =
                course.id;

            card.querySelector(".delete-course-button").dataset.courseId =
                course.id;

            // View opens assignments belonging to this course.
            const viewLink = card.querySelector(".view-course-button");

            const path =
                `/assignments?course=${encodeURIComponent(course.id)}`;

            viewLink.href = path;
            viewLink.dataset.path = path;

            list.append(card);
        });
    }

    attachEvents() {
        this.showCourses();

        const modal = this.parentElement.querySelector("#courseModal");
        const form = this.parentElement.querySelector("#courseForm");
        const title = this.parentElement.querySelector("#courseModalLabel");
        const saveButton = this.parentElement.querySelector("#saveCourseButton");
        const errorBox = this.parentElement.querySelector("#courseSaveError");
        const courseList = this.parentElement.querySelector("#courseList");

        courseList.addEventListener("click", async event => {
            const button = event.target.closest(".delete-course-button");
            if (!button || !currentUser || currentUser.uid !== this.userId) return;

            const course = this.courses.find(
                item => item.id === button.dataset.courseId
            );
            if (!course) return;

            try {
                const assignments = await this.controller.getAssignments(this.userId);
                const linked = assignments.filter(
                    assignment => assignment.courseId === course.id
                );

                const message = this.parentElement.querySelector("#courseMessage");

                if (linked.length) {
                    message.className = "alert alert-danger";
                    message.textContent =
                        `Cannot delete ${course.courseCode}: it has ${linked.length} assignment(s). Delete or move them first.`;
                    return;
                }

                if (!confirm(`Delete ${course.courseCode} — ${course.courseName}? This cannot be undone.`)) {
                    return;
                }

                await this.controller.deleteCourse(this.userId, course.id);
                this.courses = await this.controller.getCourses(this.userId);
                this.showCourses();
            } catch (error) {
                console.error("Deleting course failed:", error);

                const message = this.parentElement.querySelector("#courseMessage");
                message.className = "alert alert-danger";
                message.textContent = "Could not delete the course. Please try again.";
            }
        });

        // Add opens an empty form; Edit loads existing course information.
        modal.addEventListener("show.bs.modal", event => {
            const id = event.relatedTarget?.dataset.courseId;
            const course = this.courses.find(item => item.id === id);

            this.courseId = course ? course.id : null;

            form.reset();
            errorBox.classList.add("d-none");

            title.textContent = course ? "Edit Course" : "Add Course";

            if (course) {
                form.elements.namedItem("courseName").value =
                    course.courseName;

                form.elements.namedItem("courseCode").value =
                    course.courseCode;

                form.elements.namedItem("semester").value =
                    course.semester;
            }
        });

        // Save course information through the Controller.
        form.onsubmit = async event => {
            event.preventDefault();

            if (!currentUser || currentUser.uid !== this.userId) return;

            saveButton.disabled = true;
            errorBox.classList.add("d-none");

            try {
                const course = {
                    courseName: form.elements.namedItem("courseName").value,
                    courseCode: form.elements.namedItem("courseCode").value,
                    semester: form.elements.namedItem("semester").value
                };

                await this.controller.saveCourse(
                    this.userId,
                    course,
                    this.courseId
                );

                // Reload the courses after saving.
                this.courses = await this.controller.getCourses(this.userId);

                this.showCourses();

                bootstrap.Modal.getOrCreateInstance(modal).hide();

            } catch (error) {
                console.error("Error saving course:", error);

                errorBox.textContent =
                    "Could not save the course. Check Firestore permissions.";

                errorBox.classList.remove("d-none");

            } finally {
                saveButton.disabled = false;
            }
        };
    }

    async onLeave() {
        console.log("CourseView.onLeave() called");
    }
}
