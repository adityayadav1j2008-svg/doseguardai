import { createFileRoute } from "@tanstack/react-router";
import { Cloud, Cpu, Database, Lock, Server, Smartphone, Sparkles, Watch } from "lucide-react";
import { PageHero, SiteLayout } from "@/components/site/site-layout";
import { Reveal, SectionHeading } from "@/components/site/reveal";

export const Route = createFileRoute("/architecture")({
  head: () => ({
    meta: [
      { title: "Architecture — System Design | DoseGuard" },
      {
        name: "description",
        content:
          "The DoseGuard system architecture: wearable edge layer, secure cloud backend, AI decision engine and patient-facing applications.",
      },
      { property: "og:title", content: "Architecture — System Design | DoseGuard" },
      {
        property: "og:description",
        content: "Edge sensing, secure cloud storage and an AI decision engine, layer by layer.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ArchitecturePage,
});

const layers = [
  {
    icon: Watch,
    tag: "Layer 01",
    title: "Wearable edge",
    body: "Optical and thermal sensors with an on-device microcontroller. Handles sampling, artefact filtering and local threshold alarms so safety never depends on connectivity.",
    items: ["PPG heart rate & SpO₂", "Skin temperature", "3-axis accelerometer", "BLE sync"],
  },
  {
    icon: Smartphone,
    tag: "Layer 02",
    title: "Companion app",
    body: "The patient surface: live vitals, reminders, dose confirmation and the AI assistant. Works as the bridge between wearable and cloud.",
    items: ["Live dashboard", "Dose reminders", "AI chat", "Caregiver sharing"],
  },
  {
    icon: Cloud,
    tag: "Layer 03",
    title: "Secure backend",
    body: "A Postgres record with row-level security scoping every reading, reminder and message to its owner. Server functions enforce access before any data is read.",
    items: ["Row-level security", "Auth & sessions", "Vitals history", "Audit trail"],
  },
  {
    icon: Sparkles,
    tag: "Layer 04",
    title: "AI decision engine",
    body: "A Gemini-powered reasoning layer that turns physiology and history into a dose recommendation, followed by deterministic pharmacological guardrails.",
    items: ["Context assembly", "Model reasoning", "Guardrail validation", "Reasoning trail"],
  },
];

const specs = [
  { icon: Server, label: "Runtime", value: "TanStack Start server functions" },
  { icon: Database, label: "Data", value: "Postgres with row-level security" },
  { icon: Cpu, label: "AI", value: "Google Gemini via AI Gateway" },
  { icon: Lock, label: "Access", value: "Per-user scoped auth on every query" },
];

function ArchitecturePage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Architecture"
        title="Four layers, one"
        highlight="safety contract"
        description="Each layer can fail independently without producing an unsafe dose. Guardrails live closest to the patient, not furthest away."
      />

      <section className="mx-auto w-full max-w-7xl px-6 py-12">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {specs.map((spec, i) => (
            <Reveal key={spec.label} delay={i * 0.06}>
              <div className="glass h-full rounded-3xl p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <spec.icon size={18} />
                </span>
                <p className="mt-5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  {spec.label}
                </p>
                <p className="mt-2 text-sm leading-6 font-medium">{spec.value}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-16">
        <SectionHeading eyebrow="Stack" title="The system," highlight="layer by layer" />
        <div className="relative mt-16">
          <div className="absolute top-0 bottom-0 left-6 hidden w-px bg-gradient-to-b from-primary/50 via-border to-transparent sm:block" />
          <div className="flex flex-col gap-6">
            {layers.map((layer, i) => (
              <Reveal key={layer.title} delay={i * 0.06}>
                <div className="relative sm:pl-20">
                  <span className="gradient-brand absolute top-8 left-0 hidden h-12 w-12 items-center justify-center rounded-2xl text-primary-foreground sm:flex">
                    <layer.icon size={20} />
                  </span>
                  <div className="glass card-hover rounded-3xl p-8">
                    <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                      {layer.tag}
                    </p>
                    <h3 className="mt-3 text-xl font-semibold">{layer.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">{layer.body}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {layer.items.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-border bg-muted/40 px-3.5 py-1.5 text-xs font-medium text-muted-foreground"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-16">
        <Reveal>
          <div className="glass-strong rounded-4xl p-10 sm:p-14">
            <h2 className="text-2xl font-bold sm:text-3xl">Data flow</h2>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              {["Wearable", "Companion app", "Secure backend", "AI engine", "Patient & clinician"].map(
                (node, i, arr) => (
                  <div key={node} className="flex items-center gap-3">
                    <span className="rounded-2xl border border-border bg-muted/40 px-4 py-3 text-sm font-medium whitespace-nowrap">
                      {node}
                    </span>
                    {i < arr.length - 1 ? (
                      <span className="text-primary/60">→</span>
                    ) : null}
                  </div>
                ),
              )}
            </div>
            <p className="mt-8 text-sm leading-7 text-muted-foreground">
              Signals only travel upward; recommendations only travel back down after passing
              guardrails. No layer can bypass the validation step.
            </p>
          </div>
        </Reveal>
      </section>
    </SiteLayout>
  );
}
