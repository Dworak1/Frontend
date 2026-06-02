import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  type Auth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from "firebase/auth";
import { getAnalytics, type Analytics, isSupported } from "firebase/analytics";

const config = {
  apiKey: "AIzaSyD3KiMCx4KDU6F935Qe41VrsKq-Dh6562Y",
  authDomain: "sataratoday-14f6d.firebaseapp.com",
  projectId: "sataratoday-14f6d",
  storageBucket: "sataratoday-14f6d.firebasestorage.app",
  messagingSenderId: "801603171022",
  appId: "1:801603171022:web:3dc24cc13ba5a928a9969f",
  measurementId: "G-G8QT8MN8G1",
};

// Debug log to verify hardcoded config is active
if (typeof window !== "undefined") {
  console.log("Firebase Config (Hardcoded):", config.projectId);
}

let app: FirebaseApp | null = null;
let analytics: Analytics | null = null;

export function firebaseApp(): FirebaseApp {
  if (!app) {
    app = getApps()[0] ?? initializeApp(config);
  }
  return app;
}

export function firebaseAuth(): Auth {
  const auth = getAuth(firebaseApp());
  auth.useDeviceLanguage();
  
  // Disable reCAPTCHA app verification for local development
  // Note: This requires using a Test Phone Number configured in the Firebase Console
  if (process.env.NODE_ENV === "development") {
    auth.settings.appVerificationDisabledForTesting = true;
  }
  
  return auth;
}

export async function firebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window !== "undefined" && !analytics) {
    const supported = await isSupported();
    if (supported) {
      analytics = getAnalytics(firebaseApp());
    }
  }
  return analytics;
}

let recaptchaVerifier: RecaptchaVerifier | null = null;

export function getRecaptcha(containerId = "recaptcha-container"): RecaptchaVerifier {
  const auth = firebaseAuth();
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
      size: "invisible",
    });
  }
  return recaptchaVerifier;
}

export function resetRecaptcha() {
  if (recaptchaVerifier) {
    recaptchaVerifier.clear();
    recaptchaVerifier = null;
  }
}

export async function sendOtp(phoneE164: string): Promise<ConfirmationResult> {
  const verifier = getRecaptcha();
  try {
    console.log("Attempting to send OTP to:", phoneE164);
    return await signInWithPhoneNumber(firebaseAuth(), phoneE164, verifier);
  } catch (error: any) {
    console.error("Full Firebase Error Object:", error);
    if (error.customData?.serverResponse) {
      console.error("Server Response:", error.customData.serverResponse);
    }
    throw error;
  }
}
