import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Menu, ShieldPlus, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { LinkButton } from "./button";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "Home" },
  { to: "/problem", label: "Problem" },
  { to: "/solution", label: "Solution" },
  { to: "/architecture", label: "Architecture" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled ? "py-2" : "py-4",
      )}
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <nav
          className={cn(
            "flex items-center justify-between rounded-full px-4 py-2.5 transition-all duration-500 sm:px-5",
            scrolled ? "glass-strong" : "border border-transparent",
          )}
        >
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="gradient-brand flex h-9 w-9 items-center justify-center rounded-xl text-primary-foreground shadow-[0_10px_30px_-12px_var(--primary)]">
              <ShieldPlus size={19} />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              Dose<span className="gradient-text">Guard</span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="relative rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground" }}
                activeOptions={{ exact: link.to === "/" }}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            {isAuthenticated ? (
              <>
                <LinkButton to="/chat" variant="glass" size="sm">
                  AI Chat
                </LinkButton>
                <LinkButton to="/dashboard" size="sm">
                  Dashboard
                </LinkButton>
              </>
            ) : (
              <>
                <LinkButton to="/auth" variant="ghost" size="sm">
                  Sign in
                </LinkButton>
                <LinkButton to="/auth" search={{ mode: "signup" }} size="sm">
                  Get started
                </LinkButton>
              </>
            )}
          </div>

          <button
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="glass flex h-10 w-10 items-center justify-center rounded-full lg:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>

        <AnimatePresence>
          {open ? (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="glass-strong mt-2 flex flex-col gap-1 rounded-3xl p-4 lg:hidden"
            >
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  activeProps={{ className: "text-foreground bg-accent/40" }}
                  activeOptions={{ exact: link.to === "/" }}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                {isAuthenticated ? (
                  <>
                    <LinkButton to="/chat" variant="glass" size="sm">
                      AI Chat
                    </LinkButton>
                    <LinkButton to="/dashboard" size="sm">
                      Dashboard
                    </LinkButton>
                  </>
                ) : (
                  <>
                    <LinkButton to="/auth" variant="glass" size="sm">
                      Sign in
                    </LinkButton>
                    <LinkButton to="/auth" search={{ mode: "signup" }} size="sm">
                      Get started
                    </LinkButton>
                  </>
                )}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
