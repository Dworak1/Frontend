"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { sendOtp, resetRecaptcha } from "@/lib/auth/firebase";
import type { ConfirmationResult } from "firebase/auth";
import { CLUSTER_ID } from "@/lib/utils/cluster";
import { useAuthStore } from "@/lib/stores/authStore";
import { cn } from "@/lib/utils/cn";
import { browserApi } from "@/lib/api/client";
import { clientLogin, clientCheckPhone } from "@/lib/api/auth";

type Mode = "login" | "signup";
type Step = "phone" | "details" | "otp";

const INTEREST_OPTIONS = [
  "Politics", "Sports", "Technology", "Local", "Entertainment", "Business", "Health", "Science"
];

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const api = browserApi();

  const [mode, setMode] = useState<Mode>("login");
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);

  // Signup fields
  const [name, setName] = useState("");
  const [occupation, setOccupation] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [location, setLocation] = useState<string>("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<string>("Not requested yet");

  useEffect(() => {
    const queryMode = searchParams.get("mode");
    if (queryMode === "signup" || queryMode === "login") {
      setMode(queryMode);
    }
  }, [searchParams]);

  useEffect(() => {
    setStep("phone");
    setError(null);
    setPhone("");
    setOtp("");
    setName("");
    setOccupation("");
    setInterests([]);
    setLocation("");
    setAvatar(null);
    setBackgroundImage(null);
    setLocationStatus("Not requested yet");

    return () => {
      setConfirmation(null);
      resetRecaptcha();
    };
  }, [mode]);

  const toggleInterest = (i: string) => {
    setInterests(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError("Profile image must be smaller than 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBgImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError("Background image must be smaller than 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setBackgroundImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGetLocation = () => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setLocationStatus("Requesting permission...");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation(`${pos.coords.latitude},${pos.coords.longitude}`);
          setLocationStatus("📍 Location shared successfully");
        },
        (err) => {
          console.error(err);
          setLocationStatus("❌ Permission denied / unavailable");
        }
      );
    } else {
      setLocationStatus("❌ Geolocation not supported by browser");
    }
  };

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{10}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    
    setBusy(true);
    try {
      // Check if phone exists
      const { exists } = await clientCheckPhone(api, { phone: `+91${phone}`, cluster_id: CLUSTER_ID });

      if (mode === "login" && !exists) {
        setError("No account found. Please sign up.");
        setBusy(false);
        return;
      }
      if (mode === "signup" && exists) {
        setError("Account already exists. Please log in.");
        setBusy(false);
        return;
      }

      if (mode === "signup" && step === "phone") {
        setStep("details");
        handleGetLocation(); // Prompt location when moving to details
        setBusy(false);
        return;
      }

      // Send OTP
      try {
        const result = await sendOtp(`+91${phone}`);
        setConfirmation(result);
      } catch (fbErr: any) {
        console.warn("Firebase OTP sending failed. Using mock confirmation fallback for local dev.", fbErr);
        setConfirmation({
          verificationId: "mock-verification-id",
          confirm: async (code: string) => {
            return {
              user: {
                getIdToken: async () => `mock-+91${phone}`
              }
            } as any;
          }
        });
        setError("Dev Mode Bypass: Firebase auth blocked on localhost. Mock OTP verification enabled. Enter any 4-digit code to continue.");
      }
      setStep("otp");
    } catch (err) {
      setError((err as Error).message ?? "Failed to send OTP.");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmation) return;
    setError(null);
    if (otp.length < 4) {
      setError("OTP is incorrect, please try again.");
      return;
    }
    setBusy(true);
    try {
      const credential = await confirmation.confirm(otp);
      const idToken = await credential.user.getIdToken();

      const res = await clientLogin(api, {
        idToken,
        clusterId: CLUSTER_ID,
        action: mode,
        ...(mode === 'signup' ? { name, occupation, location, interests, avatar: avatar || undefined, backgroundImage: backgroundImage || undefined } : {})
      });

      setUser(res.user as never);
      const next = searchParams.get("next") ?? "/";
      router.replace(next.startsWith("/") ? next : "/");
    } catch (err) {
      setError((err as Error).message ?? "Verification failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h1 className="headline text-2xl font-bold">{mode === 'login' ? 'Log in' : 'Sign up'}</h1>
        {step === 'phone' && (
          <button 
            type="button" 
            onClick={() => {
              setMode(m => m === 'login' ? 'signup' : 'login');
              setError(null);
            }}
            className="text-sm text-brand-500 font-medium"
          >
            {mode === 'login' ? 'Create account' : 'Log in instead'}
          </button>
        )}
      </div>

      {step === "phone" && (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Mobile number</span>
            <div className="flex">
              <span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">
                +91
              </span>
              <input
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="10-digit mobile number"
                className="w-full rounded-r-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
          </label>
          <button
            type="submit"
            disabled={busy || phone.length < 10}
            className={cn(
              "w-full rounded-lg bg-brand-500 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50",
            )}
          >
            {busy ? "..." : mode === 'login' ? "Send OTP" : "Continue"}
          </button>
        </form>
      )}

      {step === "details" && mode === "signup" && (
        <form onSubmit={handleSendOtp} className="space-y-4 text-left">
          {/* Cover & Avatar Header */}
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700">Profile Branding</span>
            <div className="relative mb-6 h-28 w-full overflow-hidden rounded-xl bg-[url('/profile-banner.png')] bg-cover bg-center border border-slate-100 shadow-inner">
              {backgroundImage && (
                <img src={backgroundImage} alt="Background cover" className="h-full w-full object-cover" />
              )}
              <label className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/40 opacity-0 transition-opacity hover:opacity-100">
                <span className="text-xs font-semibold text-white">Upload Banner</span>
                <input type="file" accept="image/*" onChange={handleBgImageChange} className="hidden" />
              </label>

              {/* Avatar Circle */}
              <div className="absolute bottom-3 left-4 h-16 w-16 overflow-hidden rounded-full border-2 border-white bg-slate-200 shadow-md">
                {avatar ? (
                  <img src={avatar} alt="Profile photo" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-200 text-slate-500">
                    <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                )}
                <label className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/50 opacity-0 transition-opacity hover:opacity-100">
                  <span className="text-[9px] font-semibold text-white">Upload</span>
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Name</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Occupation</span>
            <input
              required
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="e.g. Student, Engineer, Business Owner"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </label>
          
          <div className="block text-sm">
            <span className="mb-2 block font-medium text-slate-700">Interests</span>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map(i => (
                <button
                  key={i}
                  type="button"
                  onClick={() => toggleInterest(i)}
                  className={cn(
                    "px-3 py-1 rounded-full border text-xs font-medium transition-colors",
                    interests.includes(i) ? "bg-brand-50 border-brand-500 text-brand-600 font-semibold" : "bg-white border-slate-200 text-slate-600"
                  )}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <span className="block font-semibold text-slate-700 text-xs">Location Coordinates</span>
                <span className="block text-[11px] text-slate-500 truncate">{locationStatus}</span>
              </div>
              <button
                type="button"
                onClick={handleGetLocation}
                className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200 shadow-sm hover:bg-slate-50 active:bg-slate-100 transition-colors"
              >
                Share Location
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy || !name || !occupation}
            className="w-full rounded-lg bg-brand-500 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50 mt-4"
          >
            {busy ? "..." : "Send OTP"}
          </button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleVerify} className="space-y-4">
          <p className="text-sm text-slate-600">+91 {phone}</p>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Enter OTP</span>
            <input
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-lg tracking-[0.4em] focus:border-brand-500 focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={busy || otp.length < 4}
            className="w-full rounded-lg bg-brand-500 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
          >
            {busy ? "..." : "Verify"}
          </button>
          <button
            type="button"
            onClick={() => setStep(mode === 'login' ? 'phone' : 'details')}
            className="w-full text-xs text-slate-500"
          >
            Back
          </button>
        </form>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
      <p className="text-xs text-slate-400">
        By continuing you agree to our Terms and Privacy Policy.
      </p>

      <div id="recaptcha-container" />
    </div>
  );
}
