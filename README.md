
# StudyFlow - AI-Assisted Assignment & Study Planner

**Course:** CMSC 4373 - Cloud Web Applications  
**Project:** Firebase-Enabled Web Application - Final Submission  
**Team Members:** Subin Shibu and Nivedita Vijayakumar

---

## 1. Project Overview

StudyFlow is a web application designed to help college students manage their coursework, organize assignments, track deadlines, and create personalized study plans using Gemini AI.

Students can create an account, add courses, manage assignments, upload supporting documents, and generate AI-powered study plans based on their assignment requirements.

The application uses Firebase for authentication, database management, file storage, and AI integration.

StudyFlow was developed using the Model-View-Controller (MVC) architecture and a Single Page Application (SPA) structure.

---

## 2. Main Features

### User Authentication

StudyFlow uses Firebase Authentication to manage student accounts.

Users can:
- Create an account.
- Log in using their email and password.
- Log out securely.
- Maintain their login session.
- Access their own courses, assignments, and study plans.

### Dashboard

The dashboard gives students a quick overview of their coursework.

It displays:
- Upcoming assignments.
- Assignments currently in progress.
- Completed assignments.
- Assignments with approaching deadlines.

Assignment counts update based on the information stored in Firestore.

### Course Management

Students can organize their assignments by course.

Features include:
- Add a new course.
- View existing courses.
- Edit course information.
- Delete a course.
- View assignments belonging to a specific course.

Courses can contain a course code, course name, and semester.

A course with existing assignments must have those assignments removed before it can be deleted.

### Assignment Management

Students can create and manage coursework assignments.

Each assignment can include:
- Assignment title.
- Associated course.
- Due date.
- Priority level.
- Completion status.
- Assignment description.
- Supporting files.
- AI-generated study plan.

Students can:
- Create assignments.
- Edit existing assignments.
- Delete assignments.
- Filter assignments by course.
- Filter assignments by status.
- Sort assignments by due date or priority.

### File Upload and Management

StudyFlow uses Firebase Storage to manage assignment attachments.

Students can:
- Upload multiple files to an assignment.
- View uploaded files.
- Download attachments.
- Remove individual files.
- Add additional attachments when editing.

Supported file formats include:
- PDF
- JPEG
- PNG
- GIF
- WebP

Each assignment supports up to five attachments, with a maximum size of 5 MiB per file.

Uploaded files are stored in folders organized by student account and assignment.

### AI Study Plan Generation

StudyFlow integrates Gemini AI using Firebase AI Logic.

Students can generate personalized study plans based on their assignment information.

The AI considers information such as:
- Assignment title.
- Course.
- Due date.
- Priority.
- Assignment status.
- Description.
- Supported attached documents.

A generated plan includes:
- An assignment overview.
- A series of recommended study steps.
- Explanations for individual steps.
- Suggested target dates when applicable.

Students can generate a study plan while creating a new assignment or editing an existing assignment.

The application also allows students to regenerate a study plan.

### Study Plans Page

StudyFlow includes a dedicated Study Plans page.

Students can:
- View previously generated plans.
- Search for plans by assignment or course.
- Select an assignment to read its saved study plan.
- Review the recommended study steps without opening the assignment editor.

Study plans are saved in Firestore with their corresponding assignments.

### Student Profile

Students can open the Profile page to:
- View their account information.
- Update their display name.
- Save profile changes.

### Loading Indicators

Bootstrap loading spinners provide visual feedback during operations that require processing time.

This includes AI study plan generation and selected application operations.

---

## 3. Technologies Used

### Frontend

- HTML5
- JavaScript (ES Modules)
- Bootstrap 5

### Backend Services

- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Firebase AI Logic
- Firebase App Check
- Firebase Hosting configuration (served locally with the Firebase CLI)

### AI Technology

- Google Gemini
- Firebase AI Logic SDK
- Gemini Developer API

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Node.js
- Firebase CLI
- Firefox or another modern browser

---

## 4. Application Architecture

StudyFlow follows the Model-View-Controller (MVC) architectural pattern.

### Model

The Model handles application data and communication with Firebase.

Model files include:

- AIPlanModel.js
- AssignmentModel.js
- CourseModel.js
- HomeModel.js
- ProfileModel.js

Models handle tasks such as retrieving data, saving records, uploading files, and communicating with the AI service.

### View

The View manages what students see and how they interact with the application.

View files include:

- AIPlanView.js
- AssignmentView.js
- CourseView.js
- HomeView.js
- ProfileView.js
- StudyPlansView.js

Views handle page content, forms, buttons, messages, and displayed information.

### Controller

Controllers connect the Views and Models.

Controller files include:

- AIPlanController.js
- AssignmentController.js
- CourseController.js
- HomeController.js
- ProfileController.js

Controllers coordinate application operations and delegate data processing to the Models.

### Single Page Application

StudyFlow uses client-side routing to navigate between pages.

The application includes the following main routes:

- `/` - Dashboard
- `/courses` - Courses
- `/assignments` - Assignments
- `/study-plans` - Saved AI Study Plans
- `/profile` - Student Profile

Navigation occurs without requiring a full browser page reload.

---

## 5. Project Structure

```text
sshibu1-nvijayakumar-project-cmsc4373/
|
|-- public/
|   |
|   |-- Controller/
|   |   |-- app.js
|   |   |-- Router.js
|   |   |-- AIPlanController.js
|   |   |-- AssignmentController.js
|   |   |-- CourseController.js
|   |   |-- HomeController.js
|   |   |-- ProfileController.js
|   |   |-- firebase_auth.js
|   |   |-- firebase_core.js
|   |   |-- firebase_db.js
|   |   |-- firebase_storage.js
|   |   |-- firebase_appcheck.js
|   |
|   |-- model/
|   |   |-- AIPlanModel.js
|   |   |-- AssignmentModel.js
|   |   |-- CourseModel.js
|   |   |-- HomeModel.js
|   |   |-- ProfileModel.js
|   |
|   |-- view/
|   |   |-- templates/
|   |   |   |-- home.html
|   |   |   |-- courses.html
|   |   |   |-- assignments.html
|   |   |   |-- studyplans.html
|   |   |   |-- profile.html
|   |   |
|   |   |-- AIPlanView.js
|   |   |-- AssignmentView.js
|   |   |-- CourseView.js
|   |   |-- HomeView.js
|   |   |-- ProfileView.js
|   |   |-- StudyPlansView.js
|   |   |-- AbstractView.js
|   |   |-- util.js
|   |
|   |-- index.html
|
|-- .firebaserc
|-- .gitignore
|-- firebase.json
|-- README.md
```

---

## 6. Installation and Setup

### Requirements

Before running StudyFlow, make sure you have:

- Visual Studio Code or another code editor.
- Node.js installed.
- Firebase CLI installed.
- A modern web browser.
- An internet connection.
- Access to the configured Firebase project.

### Step 1: Download the Project

Download or clone the project repository from GitHub.

Open the project folder in Visual Studio Code.

### Step 2: Install Firebase CLI

If Firebase CLI is not already installed, open a terminal and enter:

```bash
npm install -g firebase-tools
```

### Step 3: Sign In to Firebase

Run:

```bash
firebase login
```

Sign in with a Google account that has access to the project's Firebase configuration.

If the Firebase CLI reports that your account does not have access to the project, ask a team member to add your Google account to the `sshibu1-cmsc4373-lab1` Firebase project (Firebase Console > Project settings > Users and permissions).

### Step 4: Start the Application

From the main project folder containing firebase.json, run:

```bash
firebase serve
```

### Step 5: Open StudyFlow

Open a browser and navigate to:

http://localhost:5000

StudyFlow should display the login page.

### Step 6: Register Your App Check Debug Token (required for AI study plans)

StudyFlow protects its Gemini requests with Firebase App Check. When the app runs on `localhost`, it uses App Check's debug mode.

1. With StudyFlow open, open the browser's developer Console (F12).
2. Find the line that begins with `Firebase App Check debug token:` and copy the token.
3. In the Firebase Console, open App Check, select the Apps tab, open the menu for the StudyFlow web app, and choose Manage debug tokens.
4. Click Add debug token, paste the token, give it a name (for example, your name and browser), and save.
5. Reload StudyFlow.

Each browser gets its own token, so repeat this for every browser, incognito window, or computer used for testing. Only someone with access to the Firebase project can register a token, so testers without access should send their token to a team member.

Every other feature (login, courses, assignments, and files) works without this step. Only AI study plan generation requires it.

### Important Setup Notes

The application uses Firebase services hosted in the cloud.

The local server hosts the frontend, while authentication, database operations, file uploads, and AI generation communicate with Firebase.

An internet connection is required.

The repository's Firebase configuration is associated with the classroom Firebase project:

`sshibu1-cmsc4373-lab1`

To use a different Firebase project, the Firebase application configuration and related service settings must also be updated.

---

## 7. Demonstration Account

A demonstration account should be provided for the instructor to test StudyFlow.

**Demo Account (Student A)**

- **Test Email:** [ENTER_DEMO_EMAIL]
- **Test Password:** [ENTER_DEMO_PASSWORD]

**Second Test Account (Student B, for the User Separation test in Section 12)**

- **Test Email:** [ENTER_SECOND_DEMO_EMAIL]
- **Test Password:** [ENTER_SECOND_DEMO_PASSWORD]

Replace these placeholders with the credentials for dedicated demonstration accounts before submitting the project.

The demonstration account should contain sample data, such as:

- At least one course.
- Multiple assignments.
- A sample PDF attachment.
- A saved AI study plan.

Do not use a personal account or reuse an important password.

The repository should remain private. If a repository is made public, demonstration credentials should be provided separately rather than published in the README.

---

## 8. User Guide

### Creating an Account

1. Open StudyFlow.
2. Click Create New Account.
3. Enter your email address.
4. Confirm your email address.
5. Create a password.
6. Submit the registration form.
7. Sign in to access the application.

### Adding a Course

1. Open the Courses tab.
2. Click Add Course.
3. Enter the course code.
4. Enter the course name.
5. Select or enter the semester.
6. Save the course.

The course will appear on the Courses page.

### Creating an Assignment

1. Open the Assignments tab.
2. Click New Assignment.
3. Enter the assignment title.
4. Select the related course.
5. Choose a due date.
6. Select the priority level.
7. Select the assignment status.
8. Enter a description if needed.
9. Add supporting documents if needed.
10. Click Save Assignment.

The new assignment will appear in the assignment list.

### Editing an Assignment

1. Open Assignments.
2. Locate the assignment.
3. Click Edit.
4. Modify the information.
5. Click Save Assignment.

The updated information will be saved in Firebase Firestore.

### Managing Files

To attach files:

1. Open New Assignment or Edit.
2. Click Browse under Add attachments.
3. Select the files.
4. Click Save Assignment.

To manage existing files, use:

- View file
- Download
- Remove file

Each student's files are stored under their Firebase Storage user folder.

### Generating an AI Study Plan

1. Open the Assignments tab.
2. Create a new assignment or edit an existing one.
3. Enter the assignment information.
4. Click Generate AI Plan.
5. Wait for Gemini AI to process the request.
6. Review the generated summary and study steps.
7. Click Save Assignment.

The AI study plan is saved with the assignment.

A separate Save Plan button is not required.

### Regenerating an AI Study Plan

1. Open an existing assignment.
2. Click Edit.
3. Click Regenerate AI Plan.
4. Review the newly generated steps.
5. Click Save Assignment.

This updates the saved study plan.

### Viewing Saved Study Plans

1. Click Study Plans in the navigation bar.
2. Select an assignment from the saved plans list.
3. Review the AI-generated overview and study steps.
4. Use the search field to locate a particular assignment or course.

Students do not need to open the assignment editor simply to view an existing plan.

### Updating Assignment Progress

1. Open Assignments.
2. Click Edit on an assignment.
3. Change the status to Not Started, In Progress, or Done.
4. Save the assignment.

The dashboard reflects the updated assignment information.

### Updating the Student Profile

1. Open Profile.
2. Update the display name.
3. Save the changes.

### Logging Out

Click Logout in the navigation bar when finished.

---

## 9. Gemini AI Integration

StudyFlow uses Firebase AI Logic to communicate with Google's Gemini models.

The AI feature was developed using the existing MVC structure.

### AI Generation Process

1. AIPlanView.js collects the assignment information.
2. AIPlanController.js forwards the request.
3. AIPlanModel.js prepares the request and communicates with Gemini.
4. Gemini generates a structured study plan.
5. The application displays the plan in the assignment editor.
6. Save Assignment stores the plan in Firestore.
7. StudyPlansView.js retrieves and displays previously saved plans.

### AI Response

The AI returns structured information that includes:

- A summary.
- Step titles.
- Step descriptions.
- Optional target dates.

### Attachment Analysis

The AI feature can analyze up to two supported PDF or image attachments, with a maximum of 3 MiB per analyzed file.

Supported AI document types include:

- PDF
- JPEG
- PNG
- WebP

If an attachment cannot be analyzed, the application can still generate a plan using the assignment details and any successfully processed attachments.

### AI Limitations

AI-generated content may occasionally contain inaccurate information.

Students should review generated study plans before following them.

Gemini requests may also fail when the service experiences high demand or temporary technical issues.

Students can attempt generation again when the service becomes available.

---

## 10. Firebase Database Structure

StudyFlow uses Cloud Firestore to store course and assignment records.

### Courses

```text
users/
  {studentUID}/
    courses/
      {courseID}
```

### Assignments

```text
users/
  {studentUID}/
    assignments/
      {assignmentID}
```

### AI Study Plans

AI study plans are saved inside their corresponding assignment documents.

Example:

```text
users/
  {studentUID}/
    assignments/
      {assignmentID}/
        aiPlan
```

The `aiPlan` entry is a field within the assignment document, not a separate Firestore collection.

The field stores information such as:

- Summary
- Study steps
- Model information
- Generation date
- Analyzed attachment names

### Firebase Storage

Assignment files are organized by user and assignment.

```text
assignment_files/
  {studentUID}/
    {assignmentID}/
      uploadedFile.pdf
```

This structure helps organize files and separate student data.

---

## 11. Security

StudyFlow uses Firebase Authentication and Firebase Security Rules. The Security Rules are configured in the Firebase Console for the `sshibu1-cmsc4373-lab1` project; they are not stored as files in this repository.

### Authentication

Users must sign in before accessing their coursework.

### Firestore Security

Course and assignment records are organized under each user's UID.

Firestore Security Rules, configured in the Firebase Console, restrict access based on the authenticated user's UID.

The application code also checks that the signed-in user's UID matches the requested records before reading them.

### Firebase Storage Security

Assignment attachments are stored in user-specific folders.

Firebase Storage Security Rules, configured in the Firebase Console, restrict access to the corresponding signed-in user's UID.

### Firebase App Check

Firebase App Check protects Firebase AI Logic requests from unauthorized application access.

A debug provider is used for local development. Each browser's debug token must be registered in the Firebase Console (see Section 6, Step 6).

Debug tokens must not be committed to GitHub or included in publicly shared source code.

### Security Testing

Before deployment, the application should be tested using separate student accounts to confirm that one student cannot access another student's records or files.

---

## 12. Testing

The following application features should be tested before final submission.

### Authentication Testing

- Account registration.
- Login.
- Logout.
- Session persistence.
- Incorrect login credentials.

### Course Testing

- Create a course.
- Edit a course.
- View course assignments.
- Delete a course.
- Handle deletion when assignments still exist.

### Assignment Testing

- Create an assignment.
- Edit assignment information.
- Delete an assignment.
- Filter by course.
- Filter by status.
- Sort assignments.
- Update assignment completion status.

### File Management Testing

- Upload a PDF.
- Upload multiple attachments.
- View uploaded files.
- Download files.
- Remove attachments.
- Upload an unsupported file type.
- Test file-size limitations.

### AI Study Plan Testing

- Generate a plan for a new assignment.
- Generate a plan for an existing assignment.
- Save a generated plan.
- Reopen a saved plan.
- Regenerate an existing plan.
- View a plan in the Study Plans tab.
- Generate a plan using a supported document.
- Verify the loading spinner and error messages.

### User Separation Testing

- Sign in with Student A.
- Create courses, assignments, and attachments.
- Sign out.
- Sign in with Student B.
- Confirm Student B cannot access Student A's data.
- Confirm each student sees their own saved study plans.

---

## 13. Troubleshooting

### Application Does Not Start

Make sure Firebase CLI is installed and run:

```bash
firebase serve
```

Check that the command is executed from the project folder containing firebase.json.

### Unable to Log In

Verify the email and password.

Confirm Firebase Authentication is enabled in Firebase Console.

### Assignments Are Not Loading

Check:
- Firebase Authentication session.
- Firestore configuration.
- Firestore Security Rules.
- Browser developer Console.

### File Upload Fails

Check:
- File type.
- File size.
- Firebase Storage rules.
- Internet connection.

### File Download Fails

Check Firebase Storage access and any Cloud Storage CORS configuration issues shown in the browser Console.

### AI Study Plan Does Not Generate

Verify that:
- The assignment has a title.
- A course is selected.
- A due date is entered.
- Firebase AI Logic is enabled.
- Firebase App Check is correctly configured, and this browser's debug token is registered (see Section 6, Step 6). Console errors mentioning `appCheck/fetch-status-error` or "App Check token is invalid" mean the token is not registered.
- The Gemini model is available.

Check the browser Console for additional errors.

Temporary model-capacity errors may require another attempt later.

### Study Plans Page Is Empty

Generate a study plan for an assignment and click Save Assignment.

Then return to Study Plans and select the saved assignment.

---

## 14. Development Notes

StudyFlow was built using the MVC architecture and Firebase services.

The project was completed in multiple development stages.

### Progression 1

Focused on:
- Initial user interface.
- SPA navigation.
- MVC organization.
- Bootstrap layouts.
- Authentication setup.

### Progression 2

Focused on:
- Firebase Firestore functionality.
- Per-user course and assignment data.
- File management using Firebase Storage.
- Dashboard counts.
- Assignment filtering and sorting.
- Course and assignment deletion.

### Final Implementation

Focused on:
- Gemini AI integration.
- AI study-plan generation.
- Saving AI plans to Firestore.
- Regenerating AI plans.
- Dedicated Study Plans page.
- Loading indicators.
- Testing and final improvements.

---

## 15. Final Submission

The final project submission includes:

- Source code in GitHub.
- Project README and user guide.
- Final presentation.
- Code walkthrough video.
- Application demonstration video.
- README/user-guide walkthrough video.

Both team members should participate according to the instructor's requirements.

---

## 16. Additional Notes

StudyFlow uses Firebase AI Logic directly from its web application.

The current implementation does not include custom Cloud Functions source code.

The team should confirm with the instructor whether Cloud Functions are separately required for the final project.

This application is intended as a student coursework management and study-planning tool.

---

## 17. Team Members

**Subin Shibu**  
**Nivedita Vijayakumar**

Course: CMSC 4373 - Cloud Web Applications

University of Central Oklahoma
