import { getStorage } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-storage.js";
import { app } from "./firebase_core.js";

// Connect Cloud Storage to the existing Firebase app.
export const storage = getStorage(app);