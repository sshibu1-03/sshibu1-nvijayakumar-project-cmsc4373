// Show the Bootstrap spinner while Firebase is working.
export function startSpinner() {
    document.getElementById("spinnerOverlay").classList.replace("d-none", "d-flex");
}

// Hide the spinner after the request finishes.
export function stopSpinner() {
    document.getElementById("spinnerOverlay").classList.replace("d-flex", "d-none");
}
