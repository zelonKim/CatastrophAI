import Link from "next/link";

export default function FooterNavbar() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-800 bg-black px-6 py-12  text-sm text-zinc-500">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
        {/* Brand & Slogan */}
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 bg-yellow-300" />
            <span className="font-bold text-white">CatastrophAI</span>
          </div>
          <span className="hidden text-zinc-700 sm:inline">—</span>
          <span className="text-xs text-zinc-400">
            A community to prevent AI catastrophe
          </span>
        </div>

        {/* Copyright & Policy Links */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <div className="flex gap-6 text-xs">
            <Link href="/terms" className="transition hover:text-zinc-300">
              Terms
            </Link>
            <Link href="/privacy" className="transition hover:text-zinc-300">
              Privacy
            </Link>
            <Link href="/donate" className="transition hover:text-zinc-300">
              Donate
            </Link>
          </div>
          <span className="text-xs text-zinc-600">
            © {currentYear} CatastrophAI. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
