import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-narrow flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="headline text-5xl font-bold">404</h1>
      <p className="mt-2 text-slate-600">This page does not exist.</p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-brand-500 px-4 py-2 text-sm text-white hover:bg-brand-600"
      >
        Go home
      </Link>
    </div>
  );
}
