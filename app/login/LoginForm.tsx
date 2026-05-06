"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { sendOtp } from "@/lib/auth/firebase";
import type { ConfirmationResult } from "firebase/auth";
import { CLUSTER_ID } from "@/lib/utils/cluster";
import { useAuthStore } from "@/lib/stores/authStore";
import { cn } from "@/lib/utils/cn";

type Step = "phone" | "otp";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);

  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);

  useEffect(() => () => setConfirmation(null), []);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{10}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setBusy(true);
    try {
      const result = await sendOtp(`+91${phone}`);
      setConfirmation(result);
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

      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, clusterId: CLUSTER_ID }),
      });
      if (!res.ok) throw new Error("Session creation failed");
      const body = (await res.json()) as { success: boolean; data?: { user: unknown } };
      if (body.data?.user) setUser(body.data.user as never);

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
      <h1 className="headline text-2xl font-bold">Log in to TMN News</h1>

      {step === "phone" ? (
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
            disabled={busy}
            className={cn(
              "w-full rounded-lg bg-brand-500 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50",
            )}
          >
            {busy ? "..." : "Send OTP"}
          </button>
        </form>
      ) : (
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
            onClick={() => setStep("phone")}
            className="w-full text-xs text-slate-500"
          >
            Resend OTP
          </button>
        </form>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
      <p className="text-xs text-slate-400">
        By logging in you agree to our Terms and Privacy Policy.
      </p>

      <div id="recaptcha-container" />
    </div>
  );
}
