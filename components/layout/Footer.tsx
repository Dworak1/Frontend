import { Icon } from "@/components/ui/Icon";

export function Footer() {
  return (
    <footer className="hidden md:block py-10 px-4 md:px-14 relative bg-white dark:bg-black border-t border-black/5 dark:border-white/5 transition-colors duration-300">
      <div className="container-wide">
        <div className="h-0.5 bg-[var(--red)] rounded-full mb-7" />

        <div className="flex justify-center mb-7">
          <div className="w-full max-w-[460px] h-10 rounded-full bg-[#ECECEC]/60 dark:bg-white/10 flex items-center gap-2.5 px-4 transition-colors">
            <Icon name="search" size={15} color="var(--red)" />
            <input
              placeholder="Search"
              className="flex-1 bg-transparent border-none outline-none text-[13.5px] text-[#1a1c1c] dark:text-white placeholder:text-black/40 dark:placeholder:text-white/40 transition-colors"
            />
            <Icon name="mic" size={15} color="var(--red)" />
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-10">
          <div className="flex-shrink-0">
            <img
              src="/Logo.png"
              alt="TMN Logo"
              className="h-[42px] w-auto"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 flex-1 text-[13px] font-semibold text-[#1a1c1c] dark:text-white transition-colors">
            <div className="flex flex-col gap-3">
              <a href="#" className="hover:text-[var(--red)] transition-colors">About us</a>
              <a href="#" className="hover:text-[var(--red)] transition-colors">Terms of Use and Grievance Redressal Policy</a>
              <a href="#" className="hover:text-[var(--red)] transition-colors">Newsletter</a>
              <a href="#" className="hover:text-[var(--red)] transition-colors">Sitemap</a>
            </div>
            <div className="flex flex-col gap-3">
              <a href="#" className="hover:text-[var(--red)] transition-colors">Archives</a>
              <a href="#" className="hover:text-[var(--red)] transition-colors">Feedback</a>
              <a href="#" className="hover:text-[var(--red)] transition-colors">Advertise with us</a>
              <a href="#" className="hover:text-[var(--red)] transition-colors">Create Your Own Ad</a>
            </div>
            <div className="flex flex-col gap-3">
              <a href="#" className="hover:text-[var(--red)] transition-colors">RSS</a>
              <a href="#" className="hover:text-[var(--red)] transition-colors">ePaper</a>
              <a href="#" className="hover:text-[var(--red)] transition-colors">Privacy policy</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

