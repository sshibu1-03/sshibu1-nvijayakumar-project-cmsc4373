import {
    updateProfile
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";

export class ProfileModel {

    // Update the display name for the signed-in account.
    async updateName(user, name) {
        if (!user) {
            throw new Error("User is not signed in");
        }

        const displayName = name.trim();

        if (!displayName) {
            throw new Error("Please enter a name");
        }

        await updateProfile(user, {
            displayName: displayName
        });
    }
}
