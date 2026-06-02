import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { InterestsClient } from "./InterestsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage Interests",
  description: "Select your favorite topics to personalize your feed",
};

export default async function InterestsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return <InterestsClient user={user} />;
}
