import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { SiteSearch } from "@/components/SiteSearch";
import { SpiritMark } from "@/components/SpiritMark";
import { nav } from "@/data/nav";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("som-close-chrome", close);
    return () => window.removeEventListener("som-close-chrome", close);
  }, []);

  return (
    <header
      data-site-header
      className={cn(
        "sticky top-0 border-b border-rule/80 bg-ink/85 backdrop-blur-md",
        searching ? "z-[60]" : "z-40",
      )}
    >
      <div className="relative mx-auto flex h-[4.5rem] max-w-6xl items-center justify-end px-4 sm:h-20 sm:px-6">
        <div className="absolute inset-y-0 left-1 z-20 flex items-center sm:left-4">
          <SiteSearch onEngage={() => setOpen(false)} onActive={setSearching} />
        </div>
        <Link
          to="/"
          aria-label="Spirit of Martinez"
          className="absolute inset-y-0 left-1/2 z-10 flex min-h-11 min-w-[5.5rem] -translate-x-1/2 items-center justify-center px-3"
          onClick={() => setOpen(false)}
        >
          <SpiritMark className="h-14 w-auto text-brass sm:h-16" />
        </Link>

        <button
          type="button"
          className="relative z-20 flex size-11 shrink-0 items-center justify-center text-paper lg:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <nav className="hidden border-t border-rule/60 lg:block" aria-label="Primary">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-0.5 px-4 sm:px-6">
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "min-h-11 px-3 py-2 text-[0.78rem] tracking-[0.14em] uppercase transition-colors",
                  active ? "text-brass" : "text-fog hover:text-paper",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {open ? (
        <nav
          id="site-menu"
          className="border-t border-rule bg-ink-soft px-4 py-3 lg:hidden"
          aria-label="Primary"
        >
          <ul className="flex flex-col">
            {nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center border-b border-rule/60 text-sm tracking-[0.16em] uppercase",
                      active ? "text-brass" : "text-paper",
                    )}
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
