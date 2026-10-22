import { getFirestore } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";
import { app } from "./firebase_core.js";

// Connect Firestore to the existing Firebase app.
export const db = getFirestore(app);
