import { getStorage } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-storage.js";
import { app } from "./firebase_core.js";

// Connect Storage to our Firebase application.
export const storage = getStorage(app);
