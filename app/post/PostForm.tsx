"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { browserApi } from "@/lib/api/client";
import { submitArticle, type ArticleSubmitInput } from "@/lib/api/articles";
import { createLocation } from "@/lib/api/categories";
import type { LocationItem, Category } from "@/lib/types/api";
import { Icon } from "@/components/ui/Icon";

const BRIEF_MAX = 300;

interface PostFormProps {
  locations: LocationItem[];
  categories: Category[];
}

export function PostForm({ locations = [], categories = [] }: PostFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [brief, setBrief] = useState("");
  const [body, setBody] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [locQuery, setLocQuery] = useState("");
  const [selectedGlobalCityName, setSelectedGlobalCityName] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [allCities, setAllCities] = useState<any[]>([]);
  const [isLocLoading, setIsLocLoading] = useState(false);
  const [locationId, setLocationId] = useState<string>("");
  const [tags, setTags] = useState("");
  const [isBreaking, setIsBreaking] = useState(false);
  const [duration, setDuration] = useState<number | "">("");
  const [whatsappShare, setWhatsappShare] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<{ url: string; key: string } | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const mut = useMutation({
    mutationFn: async (input: ArticleSubmitInput) => {
      let finalLocationId = input.locationId;
      if (selectedGlobalCityName && !finalLocationId) {
        try {
          const api = browserApi();
          const newLoc = await createLocation(api, selectedGlobalCityName);
          finalLocationId = newLoc.id;
        } catch (err) {
          console.error("Failed to dynamically create geographic location:", err);
          throw new Error("Failed to register the new geographic location in the database.");
        }
      }
      return submitArticle(browserApi(), {
        ...input,
        locationId: finalLocationId || null,
      });
    },
    onSuccess: () => router.push("/profile"),
    onError: (err: Error) => setError(err.message),
  });

  const handleLocFocus = () => {
    setShowDropdown(true);
    if (allCities.length === 0) {
      setIsLocLoading(true);
      import("country-state-city").then((mod) => {
        setAllCities(mod.City.getAllCities());
        setIsLocLoading(false);
      }).catch((err) => {
        console.error("Failed to load global cities:", err);
        setIsLocLoading(false);
      });
    }
  };

  const getFilteredLocations = () => {
    const q = locQuery.trim().toLowerCase();

    // Default seeded locations to show before user types (showing up to 10 local DB ones)
    if (q.length < 2) {
      return locations.slice(0, 10).map(l => ({ ...l, isGlobal: false }));
    }

    // 1. Match from local database locations
    const dbMatches = locations
      .filter(l => l.name.toLowerCase().includes(q))
      .map(l => ({ ...l, isGlobal: false }));

    // 2. Match from global cities (if loaded)
    const globalMatches: any[] = [];
    if (allCities.length > 0) {
      for (let i = 0; i < allCities.length; i++) {
        const city = allCities[i];
        const cityNameWithCountry = `${city.name}, ${city.countryCode}`;
        if (city.name.toLowerCase().startsWith(q) || cityNameWithCountry.toLowerCase().includes(q)) {
          const existsInDb = dbMatches.some(d => d.name.toLowerCase() === cityNameWithCountry.toLowerCase());
          if (!existsInDb) {
            globalMatches.push({
              id: `global-${city.name}-${city.countryCode}-${i}`,
              name: cityNameWithCountry,
              isGlobal: true,
            });
            if (dbMatches.length + globalMatches.length >= 12) break;
          }
        }
      }
    }

    return [...dbMatches, ...globalMatches];
  };

  const filteredLocs = getFilteredLocations();

  const handleSelectLoc = (loc: { id: string; name: string; isGlobal?: boolean }) => {
    if (loc.isGlobal) {
      setLocationId("");
      setSelectedGlobalCityName(loc.name);
      setLocQuery(loc.name);
    } else {
      setLocationId(loc.id);
      setSelectedGlobalCityName("");
      setLocQuery(loc.name);
    }
    setShowDropdown(false);
  };

  const handleClearLoc = () => {
    setLocationId("");
    setSelectedGlobalCityName("");
    setLocQuery("");
    setShowDropdown(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setError("Please upload a valid image (JPEG, PNG, WebP, or GIF)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be less than 10MB");
      return;
    }

    setIsUploadingImage(true);
    try {
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);

      // Upload to backend
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/articles/upload-image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to upload image");

      const data = await response.json();
      setCoverImage(data.data);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Failed to upload image");
      setImagePreview(null);
    } finally {
      setIsUploadingImage(false);
    }
  };

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !subtitle.trim() || !brief.trim() || !body.trim() || !categoryId) {
      setError("Please fill in all required fields marked with an asterisk (*).");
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
      coverImage: coverImage || undefined,
    });
  }

  const briefLengthPercentage = Math.min(100, (brief.length / BRIEF_MAX) * 100);

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Decorative top glow */}
      <div className="relative mb-8 text-center">
        <div className="absolute inset-0 mx-auto -top-10 w-48 h-48 bg-gradient-to-tr from-[var(--red)] to-purple-600 blur-[80px] opacity-15 rounded-full pointer-events-none" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-white transition-colors">Submit a new article for moderation</h2>
        <p className="text-[13px] text-slate-400 dark:text-slate-500 mt-1 transition-colors">Your submission will go into the review queue for cluster moderators</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-500">

        {/* SECTION 1: ARTICLE CONTENT */}
        <div className="premium-card p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3.5 border-b border-slate-100 dark:border-white/5 pb-4 transition-colors">
            <div className="w-[32px] h-[32px] rounded-lg bg-[rgba(219,13,20,0.1)] flex items-center justify-center text-[var(--red)] font-extrabold text-[15px]">1</div>
            <div>
              <h3 className="text-[15px] font-bold text-slate-800 dark:text-white transition-colors">Article Content</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 transition-colors">Write your core story headlines and body</p>
            </div>
          </div>

          <Field label="Headline" required>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Major New Parks & Sports Complex Announced"
              className="premium-input font-bold"
              required
            />
          </Field>

          <Field label="Subtitle" required>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="e.g. City council approves record funding for green spaces"
              className="premium-input text-slate-600 dark:text-slate-300"
              required
            />
          </Field>

          <Field label="Brief (shown in feeds)" required>
            <div className="relative">
              <textarea
                value={brief}
                maxLength={BRIEF_MAX}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="A compelling, short 1-2 sentence teaser to hook readers scrolling the home page..."
                rows={3}
                className="premium-input resize-none pr-12"
                required
              />
              <div className="absolute right-3.5 bottom-3.5 flex items-center gap-2">
                <span className="text-[10px] font-extrabold tracking-tight text-slate-400 dark:text-slate-500">
                  {brief.length}/{BRIEF_MAX}
                </span>
                <div className="w-5 h-5 rounded-full border border-slate-200 dark:border-white/10 flex items-center justify-center relative overflow-hidden bg-slate-50 dark:bg-[#111] transition-colors">
                  <div
                    className="absolute bottom-0 left-0 w-full bg-[var(--red)] opacity-10 transition-all duration-300"
                    style={{ height: `${briefLengthPercentage}%` }}
                  />
                  <div className={`w-1.5 h-1.5 rounded-full ${brief.length >= BRIEF_MAX - 10 ? 'bg-[var(--red)] animate-pulse' : 'bg-slate-300 dark:bg-slate-600'}`} />
                </div>
              </div>
            </div>
          </Field>

          <Field label="Body Story" required>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write the full body of the story here. Support paragraphs, quotes, and detailed breakdowns..."
              rows={12}
              className="premium-input font-medium leading-relaxed scrollbar-thin"
              required
            />
          </Field>

          <Field label="Cover Image">
            <div className="space-y-3">
              {imagePreview && (
                <div className="relative w-full h-48 rounded-lg overflow-hidden border border-slate-200 dark:border-white/10">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null);
                      setCoverImage(null);
                    }}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-700 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageUpload}
                disabled={isUploadingImage}
                className="block w-full text-sm cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--red)] file:text-white hover:file:opacity-90 disabled:opacity-50"
              />
              <p className="text-xs text-slate-400 dark:text-slate-500">
                {isUploadingImage ? "Uploading..." : "Upload a cover image (JPEG, PNG, WebP, GIF) - Max 10MB"}
              </p>
            </div>
          </Field>
        </div>

        {/* SECTION 2: TAXONOMY & METADATA */}
        <div className="premium-card p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3.5 border-b border-slate-100 dark:border-white/5 pb-4 transition-colors">
            <div className="w-[32px] h-[32px] rounded-lg bg-[rgba(219,13,20,0.1)] flex items-center justify-center text-[var(--red)] font-extrabold text-[15px]">2</div>
            <div>
              <h3 className="text-[15px] font-bold text-slate-800 dark:text-white transition-colors">Taxonomy & Meta</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 transition-colors">Categorize your article and specify locations</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field label="Category" required>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="premium-select"
                required
              >
                <option value="" disabled className="text-slate-400">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Geographic Location">
              <div className="relative">
                {/* Search Input Container */}
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none text-slate-400 dark:text-slate-500">
                    <Icon name="globe" size={17} color="currentColor" />
                  </div>
                  <input
                    value={locQuery}
                    onChange={(e) => {
                      setLocQuery(e.target.value);
                      setShowDropdown(true);
                      if (e.target.value === "") {
                        setLocationId("");
                        setSelectedGlobalCityName("");
                      }
                    }}
                    onFocus={handleLocFocus}
                    placeholder="Search global cities (e.g. New York, London, Satara)..."
                    className="premium-input pl-10 pr-10"
                    style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                  />
                  {(locQuery || selectedGlobalCityName) && (
                    <button
                      type="button"
                      onClick={handleClearLoc}
                      className="absolute right-3 z-50 w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 flex items-center justify-center text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                    >
                      <Icon name="close" size={12} color="currentColor" />
                    </button>
                  )}
                </div>

                {/* Floating Autocomplete Dropdown */}
                {showDropdown && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowDropdown(false)}
                    />
                    <div className="absolute left-0 right-0 mt-2 max-h-60 overflow-y-auto rounded-xl border border-slate-200 dark:border-white/5 bg-white/95 dark:bg-black/95 backdrop-blur-xl shadow-xl z-50 py-1.5 scrollbar-thin transition-all">
                      {isLocLoading ? (
                        <div className="px-4 py-3 text-xs text-slate-400 dark:text-slate-500 flex items-center gap-2">
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-t-transparent border-[var(--red)] animate-spin" />
                          Loading global cities database...
                        </div>
                      ) : (
                        <>
                          {/* Static Global Option */}
                          <button
                            type="button"
                            onClick={() => {
                              setLocationId('');
                              setSelectedGlobalCityName('');
                              setLocQuery('Global');
                              setShowDropdown(false);
                            }}
                            className="w-full px-4 py-2.5 text-left text-[13.5px] hover:bg-slate-50 dark:hover:bg-white/5 flex items-center gap-2 border-b border-slate-100 dark:border-white/5 transition-colors text-[var(--red)] font-bold"
                          >
                            <Icon name="globe" size={14} color="currentColor" />
                            <span>Global</span>
                          </button>

                          {filteredLocs.length === 0 ? (
                            <div className="px-4 py-3 text-xs text-slate-400 dark:text-slate-500">
                              No matching cities found
                            </div>
                          ) : (
                            <>
                              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-600 select-none mt-1">
                                {locQuery.trim().length < 2 ? "Popular & Local Cities" : "Search Results"}
                              </div>
                              {filteredLocs.map((loc) => (
                                <button
                                  key={loc.id}
                                  type="button"
                                  onClick={() => handleSelectLoc(loc)}
                                  className="w-full px-4 py-2.5 text-left text-[13.5px] hover:bg-slate-50 dark:hover:bg-white/5 flex items-center transition-colors text-slate-700 dark:text-slate-200"
                                >
                                  <span className="font-medium">{loc.name}</span>
                                </button>
                              ))}
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </Field>
          </div>

          <Field label="Tags (comma-separated)">
            <div className="relative flex items-center">
              <div className="absolute left-3.5 pointer-events-none text-slate-400 dark:text-slate-600">#</div>
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="politics, environment, infrastructure"
                className="premium-input pl-8"
              />
            </div>
          </Field>
        </div>

        {/* SECTION 3: DISTRIBUTION & SETTINGS */}
        <div className="premium-card p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3.5 border-b border-slate-100 dark:border-white/5 pb-4 transition-colors">
            <div className="w-[32px] h-[32px] rounded-lg bg-[rgba(219,13,20,0.1)] flex items-center justify-center text-[var(--red)] font-extrabold text-[15px]">3</div>
            <div>
              <h3 className="text-[15px] font-bold text-slate-800 dark:text-white transition-colors">Distribution & Flags</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 transition-colors">Toggle breaking news banners and integrations</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Breaking News Toggle */}
            <div
              onClick={() => setIsBreaking(!isBreaking)}
              className={`p-4 rounded-xl border flex flex-col gap-1 cursor-pointer transition-all duration-300 ${isBreaking
                  ? 'border-[var(--red)] bg-[rgba(219,13,20,0.02)] shadow-md dark:shadow-none'
                  : 'border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 hover:bg-slate-50/50 dark:hover:bg-white/5'
                }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-bold text-slate-800 dark:text-white transition-colors">Mark as Breaking News</span>
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${isBreaking ? 'border-[var(--red)] bg-[var(--red)] text-white' : 'border-slate-300 dark:border-slate-600'
                  }`}>
                  {isBreaking && <Icon name="check" size={10} color="#fff" stroke={3} />}
                </div>
              </div>
              <span className="text-xs text-slate-400 dark:text-slate-500 leading-normal">Pins story to top ticker and triggers automated push notifications.</span>
            </div>

            {/* WhatsApp Share Toggle */}
            <div
              onClick={() => setWhatsappShare(!whatsappShare)}
              className={`p-4 rounded-xl border flex flex-col gap-1 cursor-pointer transition-all duration-300 ${whatsappShare
                  ? 'border-emerald-500 bg-[rgba(16,185,129,0.02)] shadow-md dark:shadow-none'
                  : 'border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 hover:bg-slate-50/50 dark:hover:bg-white/5'
                }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-bold text-slate-800 dark:text-white transition-colors">Share to WhatsApp</span>
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${whatsappShare ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600'
                  }`}>
                  {whatsappShare && <Icon name="check" size={10} color="#fff" stroke={3} />}
                </div>
              </div>
              <span className="text-xs text-slate-400 dark:text-slate-500 leading-normal">Automatically publishes summary to connected cluster WhatsApp groups.</span>
            </div>
          </div>

          {isBreaking && (
            <div className="animate-in slide-in-from-top-3 duration-300 p-4 bg-slate-50 dark:bg-[#111] rounded-xl border border-slate-200 dark:border-white/5 space-y-3 transition-colors">
              <Field label="Breaking News Expiration Duration (minutes)">
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    value={duration}
                    onChange={(e) => setDuration(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="e.g. 60"
                    className="premium-input max-w-[150px] text-center font-bold"
                    required
                  />
                  <span className="text-xs text-slate-400 dark:text-slate-500 transition-colors">Minutes (The banner expires automatically after this duration)</span>
                </div>
              </Field>
            </div>
          )}
        </div>

        {error && (
          <div className="animate-pulse p-4 rounded-xl border border-red-200 bg-red-50/30 text-red-600 flex items-center gap-3 text-sm">
            <Icon name="bell" size={18} color="#dc2626" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={mut.isPending}
          className="w-full h-[48px] rounded-xl bg-gradient-to-r from-[var(--red)] to-red-600 text-white font-extrabold text-sm shadow-md shadow-red-500/10 hover:shadow-lg hover:shadow-red-500/20 active:scale-98 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer border-none"
        >
          {mut.isPending ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              <span>Submitting for review...</span>
            </>
          ) : (
            <>
              <Icon name="check" size={16} color="white" stroke={3} />
              <span>Submit news story for review</span>
            </>
          )}
        </button>
      </form>

      {/* Dynamic Scoped CSS */}
      <style jsx global>{`
        .premium-card {
          background-color: var(--bg-card, #ffffff);
          border: 1px solid var(--border-soft, #f1f5f9);
          border-radius: 1.25rem;
          box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.03);
          transition: background-color 0.3s, border-color 0.3s, box-shadow 0.3s;
        }
        .dark .premium-card {
          background-color: #161616;
          border-color: rgba(255, 255, 255, 0.04);
          box-shadow: none;
        }

        .premium-input, .premium-select {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid rgb(226 232 240);
          background-color: #ffffff;
          padding: 0.75rem 1rem;
          font-size: 0.875rem;
          font-family: inherit;
          color: rgb(30 41 59);
          transition: all 0.3s ease;
        }
        .dark .premium-input, .dark .premium-select {
          border-color: rgba(255, 255, 255, 0.08);
          background-color: #1a1a1a;
          color: #f8fafc;
        }

        .premium-input.pl-8 {
          padding-left: 2.25rem !important;
        }
        .premium-input.pr-12 {
          padding-right: 3.25rem !important;
        }

        .premium-input:focus, .premium-select:focus {
          outline: none;
          border-color: var(--red, #db0d14);
          box-shadow: 0 0 0 4px rgba(219, 13, 20, 0.06);
        }
        .premium-input::placeholder {
          color: rgb(148 163 184);
        }
        .dark .premium-input::placeholder {
          color: rgb(71 85 105);
        }
        
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.3);
          border-radius: 20px;
        }
      `}</style>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-2 block font-bold text-slate-700 dark:text-slate-300 transition-colors">
        {label}
        {required && <span className="ml-1 text-[var(--red)] font-extrabold">*</span>}
      </span>
      {children}
    </label>
  );
}
