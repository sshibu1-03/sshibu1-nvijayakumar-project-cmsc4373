import {
    initializeAppCheck,
    ReCaptchaEnterpriseProvider
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app-check.js";

import { app } from "./firebase_core.js";

// Local development uses a Firebase-registered App Check debug token.
const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);

if (isLocal) {
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}

// Public reCAPTCHA Enterprise site key, not a Gemini API key.
const SITE_KEY = "6Lccsy0uAAAAADn88QhFi5vTJCSs3N080aSYrOi4";

export const appCheck = initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(SITE_KEY),
    isTokenAutoRefreshEnabled: true
});
