"use strict";

const fs = require("node:fs");
const path = require("node:path");

// Run this script from the main StudyFlow project folder.

const viewPath = path.join(
    __dirname,
    "public",
    "view",
    "AssignmentView.js"
);

const modelPath = path.join(
    __dirname,
    "public",
    "model",
    "AssignmentModel.js"
);

const templatePath = path.join(
    __dirname,
    "public",
    "view",
    "templates",
    "assignments.html"
);

const paths = [viewPath, modelPath, templatePath];

// Verify all required files exist before making changes.
for (const filePath of paths) {
    if (!fs.existsSync(filePath)) {
        throw new Error(
            "Required file not found: " +
            path.relative(__dirname, filePath)
        );
    }
}

function readFile(filePath) {
    return fs.readFileSync(filePath, "utf8");
}

function normalize(text) {
    return text.replace(/\r\n/g, "\n");
}

function replaceExactlyOnce(text, oldCode, newCode, fileName) {
    const count = text.split(oldCode).length - 1;

    if (count !== 1) {
        throw new Error(
            `Could not find the expected code in ${fileName}. ` +
            `Found ${count} matches. No files changed.`
        );
    }

    return text.replace(oldCode, newCode);
}

const originalView = readFile(viewPath);
const originalModel = readFile(modelPath);
const originalTemplate = readFile(templatePath);

let view = normalize(originalView);
let model = normalize(originalModel);
let template = normalize(originalTemplate);

// --------------------------------------------------
// AssignmentView.js
// Pass a generated AI plan to the assignment save process.
// --------------------------------------------------

if (!view.includes("const stagedPlan = root.querySelector")) {

    const oldViewCode = `            files
        };

        button.disabled = true;`;

    const newViewCode = `            files
        };

        // Include the generated AI plan when saving this assignment.
        const stagedPlan = root.querySelector("#assignmentModal")?.__studyFlowAIPlan;

        if (stagedPlan) {
            assignment.aiPlan = stagedPlan;
        }

        button.disabled = true;`;

    view = replaceExactlyOnce(
        view,
        oldViewCode,
        newViewCode,
        "AssignmentView.js"
    );
}

// --------------------------------------------------
// AssignmentModel.js
// Store the generated AI plan with the assignment.
// --------------------------------------------------

if (!model.includes("if (assignment.aiPlan)")) {

    const oldModelCode = `            description: (assignment.description || "").trim()
        };

        const uploadedAttachments = [];`;

    const newModelCode = `            description: (assignment.description || "").trim()
        };

        // Preserve an AI study plan when one is provided.
        if (assignment.aiPlan) {
            data.aiPlan = {
                ...assignment.aiPlan,
                savedAt: serverTimestamp()
            };
        }

        const uploadedAttachments = [];`;

    model = replaceExactlyOnce(
        model,
        oldModelCode,
        newModelCode,
        "AssignmentModel.js"
    );
}

// --------------------------------------------------
// assignments.html
// Enable Generate AI Plan regardless of line spacing.
// --------------------------------------------------

const buttonPattern =
    /<button\b(?=[^>]*\bid\s*=\s*["']generatePlanBtn["'])[^>]*>/gi;

const buttons = template.match(buttonPattern) || [];

if (buttons.length !== 1) {
    throw new Error(
        "Could not find exactly one Generate AI Plan button. " +
        "No files changed."
    );
}

const originalButton = buttons[0];

// Remove the disabled attribute if it is present.
// Leave the button alone if it is already enabled.
const enabledButton = originalButton.replace(
    /\s+disabled(?:\s*=\s*(?:"disabled"|'disabled'|disabled))?(?=\s|>)/gi,
    ""
);

template = template.replace(
    originalButton,
    enabledButton
);

// Update the help text only if the original wording exists.
template = template.replace(
    "Gemini uses saved assignment details and can analyze",
    "Gemini uses the current assignment form and can analyze"
);

// --------------------------------------------------
// Save changes after ALL checks have passed.
// --------------------------------------------------

const updates = [
    [viewPath, originalView, view],
    [modelPath, originalModel, model],
    [templatePath, originalTemplate, template]
];

for (const [filePath, original, updated] of updates) {

    const finalText = original.includes("\r\n")
        ? updated.replace(/\n/g, "\r\n")
        : updated;

    if (finalText === original) {
        console.log(
            "Already correct: " +
            path.relative(__dirname, filePath)
        );
        continue;
    }

    // Make a backup before replacing the file.
    fs.copyFileSync(
        filePath,
        filePath + ".before-ai-fix.bak"
    );

    fs.writeFileSync(
        filePath,
        finalText,
        "utf8"
    );

    console.log(
        "Updated: " +
        path.relative(__dirname, filePath)
    );
}

// Keep backup files out of Git.
const gitignorePath = path.join(__dirname, ".gitignore");

if (fs.existsSync(gitignorePath)) {
    const ignore = readFile(gitignorePath);

    if (!ignore.includes("*.before-ai-fix.bak")) {
        fs.appendFileSync(
            gitignorePath,
            "\n*.before-ai-fix.bak\n"
        );
    }
}

console.log("");
console.log("StudyFlow AI save integration installed successfully.");
console.log("Existing assignment features preserved.");
