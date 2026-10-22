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

        // Get courses for the current Firebase account.
        this.userId = currentUser.uid;

        try {
            this.courses = await this.controller.getCourses(this.userId);
            this.loadError = "";
        } catch (error) {
            console.error("Error loading courses:", error);
            this.loadError = "Could not load courses. Check Firestore and its rules.";
        }
    }

    async updateView() {
        const viewWrapper = document.createElement("div");
        const response = await fetch("/view/templates/courses.html", {
            cache: "no-store"
        });

        if (!response.ok) throw new Error("Could not load courses.html");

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
            empty.textContent = "No courses yet. Select Add Course to get started.";
            list.append(empty);
            return;
        }

        // Make a Bootstrap card for each saved course.
        this.courses.forEach(course => {
            const card = template.content.firstElementChild.cloneNode(true);

            card.querySelector(".course-code").textContent = course.courseCode;
            card.querySelector(".course-name").textContent = course.courseName;
            card.querySelector(".course-semester").textContent = course.semester;
            card.querySelector(".edit-course-button").dataset.courseId = course.id;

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

        // Add opens a blank form; Edit fills in the selected course.
        modal.addEventListener("show.bs.modal", event => {
            const id = event.relatedTarget?.dataset.courseId;
            const course = this.courses.find(item => item.id === id);

            this.courseId = course ? course.id : null;
            form.reset();
            errorBox.classList.add("d-none");
            title.textContent = course ? "Edit Course" : "Add Course";

            if (course) {
                form.elements.namedItem("courseName").value = course.courseName;
                form.elements.namedItem("courseCode").value = course.courseCode;
                form.elements.namedItem("semester").value = course.semester;
            }
        });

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

                await this.controller.saveCourse(this.userId, course, this.courseId);

                // Read the updated list after saving.
                this.courses = await this.controller.getCourses(this.userId);
                this.showCourses();

                bootstrap.Modal.getOrCreateInstance(modal).hide();
            } catch (error) {
                console.error("Error saving course:", error);
                errorBox.textContent = "Could not save the course. Check Firestore permissions.";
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
