import {
    getAuth,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    createUserWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";

import { app } from "./firebase_core.js";

const auth = getAuth(app);
export let currentUser = null;

// These are the original Firebase authentication operations.
export async function loginFirebase(email, password) {
    await signInWithEmailAndPassword(auth, email, password);
}

export async function logoutFirebase() {
    await signOut(auth);
}

export async function createAccount(email, password) {
    await createUserWithEmailAndPassword(auth, email, password);
}

// app.js registers the screen-update callback after creating the Router.
// We no longer import app.js here, which avoids a circular import.
export function watchAuthState(updateScreen) {
    return onAuthStateChanged(auth, user => {
        currentUser = user; // Other Views already import this value.
        updateScreen(user);
    });
}
