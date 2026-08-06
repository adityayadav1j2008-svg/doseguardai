import { Link } from "@tanstack/react-router";
import { ShieldPlus, Github, Linkedin, Mail } from "lucide-react";

const columns = [
  {
    title: "Product",
    links: [
      { to: "/solution", label: "Solution" },
      { to: "/architecture", label: "Architecture" },
      { to: "/dashboard", label: "Dashboard" },
      { to: "/chat", label: "AI Assistant" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/about", label: "About" },
      { to: "/problem", label: "The Problem" },
      { to: "/contact", label: "Contact" },
      { to: "/auth", label: "Sign in" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="relative mt-32 border-t border-border/60">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <span className="gradient-brand flex h-9 w-9 items-center justify-center rounded-xl text-primary-foreground">
              <ShieldPlus size={19} />
            </span>
            <span className="font-display text-lg font-bold">
              Dose<span className="gradient-text">Guard</span>
            </span>
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-7 text-muted-foreground">
            An AI-powered wearable platform for continuous vitals monitoring and safe,
            adaptive micro-dosing decisions.
          </p>
          <div className="mt-6 flex gap-2">
            {[Github, Linkedin, Mail].map((Icon, i) => (
              <span
                key={i}
                className="glass flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
              >
                <Icon size={16} />
              </span>
            ))}
          </div>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold tracking-wider text-foreground uppercase">
              {col.title}
            </h4>
            <ul className="mt-5 flex flex-col gap-3">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h4 className="text-sm font-semibold tracking-wider text-foreground uppercase">
            Safety notice
          </h4>
          <p className="mt-5 text-sm leading-7 text-muted-foreground">
            DoseGuard is a research and educational platform. It does not replace advice
            from a licensed clinician.
          </p>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-6 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} DoseGuard. All rights reserved.</span>
          <span>Built with an AI decision engine and clinical safety guardrails.</span>
        </div>
      </div>
    </footer>
  );
}
