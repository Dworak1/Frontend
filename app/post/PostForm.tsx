"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { browserApi } from "@/lib/api/client";
import { submitArticle, type ArticleSubmitInput } from "@/lib/api/articles";
import type { LocationItem } from "@/lib/types/api";

const BRIEF_MAX = 300;

export function PostForm({ locations }: { locations: LocationItem[] }) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [brief, setBrief] = useState("");
  const [body, setBody] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [locationId, setLocationId] = useState<string>("");
  const [tags, setTags] = useState("");
  const [isBreaking, setIsBreaking] = useState(false);
  const [duration, setDuration] = useState<number | "">("");
  const [whatsappShare, setWhatsappShare] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: (input: ArticleSubmitInput) => submitArticle(browserApi(), input),
    onSuccess: () => router.push("/profile"),
    onError: (err: Error) => setError(err.message),
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !subtitle.trim() || !brief.trim() || !body.trim() || !categoryId) {
      setError("Please fill all required fields.");
      return;
    }
    if (isBreaking && (!duration || Number(duration) < 1)) {
      setError("Breaking news requires a duration in minutes.");
      return;
    }
    mut.mutate({
      originalLang: "en",
      title: title.trim(),
      subtitle: subtitle.trim(),
      brief: brief.trim(),
      body,
      categoryId,
      locationId: locationId || null,
      tags: tags.split(",").map((s) => s.trim()).filter(Boolean),
      whatsappShare,
      isBreakingNews: isBreaking,
      breakingNewsDuration: isBreaking ? Number(duration) : undefined,
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="Headline" required>
        <input value={title} onChange={(e) => setTitle(e.target.value)} className="input" required />
      </Field>

      <Field label="Subtitle" required>
        <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="input" required />
      </Field>

      <Field label="Brief (shown in feed)" required hint={`${brief.length}/${BRIEF_MAX}`}>
        <textarea
          value={brief}
          maxLength={BRIEF_MAX}
          onChange={(e) => setBrief(e.target.value)}
          rows={3}
          className="input"
          required
        />
      </Field>

      <Field label="Body" required>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={10}
          className="input"
          required
        />
      </Field>

      <Field label="Category" required>
        <input
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          placeholder="Category UUID"
          className="input"
          required
        />
        <p className="mt-1 text-xs text-slate-400">
          Categories endpoint TBD — paste a UUID for now.
        </p>
      </Field>

      <Field label="Location">
        <select value={locationId} onChange={(e) => setLocationId(e.target.value)} className="input">
          <option value="">—</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Tags">
        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="comma, separated"
          className="input"
        />
      </Field>

      <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={isBreaking}
            onChange={(e) => setIsBreaking(e.target.checked)}
          />
          <span className="text-sm font-medium">Mark as breaking news</span>
        </label>
        {isBreaking && (
          <Field label="Duration (minutes)">
            <input
              type="number"
              min={1}
              value={duration}
              onChange={(e) =>
                setDuration(e.target.value === "" ? "" : Number(e.target.value))
              }
              className="input"
              required
            />
          </Field>
        )}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={whatsappShare}
            onChange={(e) => setWhatsappShare(e.target.checked)}
          />
          <span className="text-sm">Share to WhatsApp on approval</span>
        </label>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={mut.isPending}
        className="w-full rounded-lg bg-brand-500 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
      >
        {mut.isPending ? "Submitting..." : "Submit for review"}
      </button>

      <style>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid rgb(203 213 225);
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
        }
        .input:focus {
          outline: none;
          border-color: rgb(30 58 138);
        }
      `}</style>
    </form>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 flex items-center justify-between">
        <span className="font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </span>
        {hint && <span className="text-xs text-slate-400">{hint}</span>}
      </span>
      {children}
    </label>
  );
}
