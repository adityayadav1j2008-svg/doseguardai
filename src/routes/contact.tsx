import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, MapPin, MessageSquare, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { PageHero, SiteLayout } from "@/components/site/site-layout";
import { Reveal } from "@/components/site/reveal";
import { Button } from "@/components/site/button";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Talk to the DoseGuard Team" },
      {
        name: "description",
        content:
          "Reach the DoseGuard team about pilots, clinical collaboration, research partnerships or platform questions.",
      },
      { property: "og:title", content: "Contact — Talk to the DoseGuard Team" },
      {
        property: "og:description",
        content: "Pilots, clinical collaboration and research partnerships.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(255),
  subject: z.string().trim().min(3, "Please add a subject").max(150),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1500),
});

const details = [
  { icon: Mail, label: "Email", value: "team@doseguard.health" },
  { icon: Phone, label: "Phone", value: "+1 (555) 018-2240" },
  { icon: MapPin, label: "Location", value: "Remote-first · global team" },
  { icon: MessageSquare, label: "Response time", value: "Within two business days" },
];

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      setForm({ name: "", email: "", subject: "", message: "" });
      toast.success("Thanks — your message has been received.");
    }, 700);
  }

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Contact"
        title="Let's talk about"
        highlight="safer dosing"
        description="Whether you run a clinic, a research group or a care programme, we'd like to hear how continuous monitoring could fit your workflow."
      />

      <section className="mx-auto grid w-full max-w-7xl gap-6 px-6 py-12 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal>
          <div className="glass h-full rounded-4xl p-8">
            <h2 className="text-lg font-semibold">Direct channels</h2>
            <div className="mt-7 flex flex-col gap-6">
              {details.map((detail) => (
                <div key={detail.label} className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                    <detail.icon size={18} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      {detail.label}
                    </p>
                    <p className="mt-1 text-sm font-medium">{detail.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-9 rounded-2xl border border-border bg-muted/30 p-5 text-xs leading-6 text-muted-foreground">
              DoseGuard is a research and educational platform. For urgent medical concerns,
              contact your clinician or local emergency services.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <form onSubmit={handleSubmit} className="glass-strong rounded-4xl p-8 sm:p-10">
            <h2 className="text-lg font-semibold">Send a message</h2>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <Field
                label="Name"
                value={form.name}
                maxLength={100}
                onChange={(v) => setForm({ ...form, name: v })}
                placeholder="Jane Doe"
              />
              <Field
                label="Email"
                type="email"
                value={form.email}
                maxLength={255}
                onChange={(v) => setForm({ ...form, email: v })}
                placeholder="you@example.com"
              />
            </div>
            <div className="mt-4">
              <Field
                label="Subject"
                value={form.subject}
                maxLength={150}
                onChange={(v) => setForm({ ...form, subject: v })}
                placeholder="Clinical pilot enquiry"
              />
            </div>
            <label className="mt-4 flex flex-col gap-2">
              <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Message
              </span>
              <textarea
                value={form.message}
                maxLength={1500}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                rows={6}
                placeholder="Tell us about your use case…"
                className="w-full resize-none rounded-2xl border border-input bg-background/50 px-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none"
              />
            </label>
            <Button type="submit" size="lg" disabled={busy} className="mt-6 w-full sm:w-auto">
              <Send size={16} />
              {busy ? "Sending…" : "Send message"}
            </Button>
          </form>
        </Reveal>
      </section>
    </SiteLayout>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      <input
        type={type}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-2xl border border-input bg-background/50 px-4 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none"
      />
    </label>
  );
}
