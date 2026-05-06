export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="hidden border-t border-slate-200 bg-slate-50 md:block">
      <div className="container-wide flex h-14 items-center justify-between text-xs text-slate-500">
        <span>© {year} TMN News</span>
        <span>English-language news, fast and trustworthy.</span>
      </div>
    </footer>
  );
}
