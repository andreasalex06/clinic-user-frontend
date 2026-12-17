import { NavLink } from "react-router-dom";
import { cn } from "../lib/utils";

const links = [
  { to: "/login", label: "Masuk" },
  { to: "/register", label: "Daftar" },
  { to: "/faq", label: "FAQ" }
];

export function PublicNav() {
  return (
    <nav className="sticky top-0 z-30 w-full border-b border-teal-800 bg-teal-700 shadow-sm" aria-label="Navigasi publik">
      <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-7">
        <NavLink to="/login" className="flex min-w-0 items-center gap-2 rounded-lg px-1 py-1.5 sm:px-2">
          <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-white p-1">
            <img src="/logo.png" alt="" className="size-full object-contain" />
          </span>
          <span className="truncate text-sm font-semibold text-white sm:text-base">Sarana Medika</span>
        </NavLink>
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => cn(
                "inline-flex min-h-10 items-center justify-center rounded-lg px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3 sm:text-sm",
                isActive ? "bg-white text-teal-800" : "text-teal-50 hover:bg-white/15 hover:text-white"
              )}
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
