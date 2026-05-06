import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { UserMenu } from "./UserMenu";

export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container-wide flex h-14 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-500 text-[10px] font-black text-white">
            TMN
          </div>
          <span className="headline text-xl font-bold tracking-tight">
            TMN News
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm md:flex">
          <Link href="/" className="text-slate-700 hover:text-brand-600">
            Home
          </Link>
          <Link href="/search" className="text-slate-700 hover:text-brand-600">
            Search
          </Link>
          {user && (
            <Link href="/post" className="text-slate-700 hover:text-brand-600">
              Post
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <UserMenu user={user} />
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-brand-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-600"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
