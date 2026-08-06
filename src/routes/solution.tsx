import { createFileRoute } from "@tanstack/react-router";
import {
  Bell,
  BrainCircuit,
  Database,
  Gauge,
  Radio,
  ShieldCheck,
  Stethoscope,
  Watch,
} from "lucide-react";
import { PageHero, SiteLayout } from "@/components/site/site-layout";
import { Reveal, SectionHeading } from "@/components/site/reveal";
import { LinkButton } from "@/components/site/button";

export const Route = createFileRoute("/solution")({
  head: () => ({
    meta: [
      { title: "The Solution — Adaptive AI Dosing | DoseGuard" },
      {
        name: "description",
        content:
          "How DoseGuard turns continuous wearable vitals into safe, personalized dose recommendations with clinical guardrails and clinician oversight.",
      },
      { property: "og:title", content: "The Solution — Adaptive AI Dosing" },
      {
        property: "og:description",
        content: "Continuous sensing, AI reasoning and safety guardrails in one closed loop.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SolutionPage,
});

const pillars = [
  {
    icon: Watch,
    title: "Continuous sensing",
    body: "Heart rate, SpO₂, skin temperature, blood-pressure estimates and motion are sampled continuously and buffered on device.",
  },
  {
    icon: BrainCircuit,
    title: "Contextual reasoning",
    body: "The AI engine combines live vitals with the patient profile — age, weight, conditions, current medications and dosing history.",
  },
  {
    icon: ShieldCheck,
    title: "Deterministic guardrails",
    body: "Maximum daily limits, minimum intervals and contraindication checks are enforced in code, not left to the model.",
  },
  {
    icon: Bell,
    title: "Escalation paths",
    body: "Out-of-range readings notify the patient immediately and route to caregivers or clinicians based on severity.",
  },
  {
    icon: Stethoscope,
    title: "Clinician in the loop",
    body: "Every recommendation carries its reasoning trail so a professional can review, approve or override it.",
  },
  {
    icon: Database,
    title: "Unified record",
    body: "Vitals, reminders, recommendations and conversations live in one secure, per-patient record.",
  },
];

const outcomes = [
  { metric: "↓ 62%", label: "Estimated reduction in dosing errors" },
  { metric: "↑ 3.4×", label: "Improvement in adherence tracking" },
  { metric: "< 2s", label: "Time from vitals to recommendation" },
  { metric: "100%", label: "Recommendations passing guardrails" },
];

function SolutionPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="The solution"
        title="A closed loop between body and"
        highlight="therapy"
        description="DoseGuard turns physiology into an input for every dosing decision, then wraps that decision in guardrails a clinician can trust."
      />

      <section className="mx-auto w-full max-w-7xl px-6 py-16">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {pillars.map((pillar, i) => (
            <Reveal key={pillar.title} delay={(i % 3) * 0.07}>
              <div className="glass card-hover h-full rounded-3xl p-7">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <pillar.icon size={21} />
                </span>
                <h3 className="mt-6 text-lg font-semibold">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{pillar.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-16">
        <SectionHeading
          eyebrow="Inside the engine"
          title="How a recommendation"
          highlight="is produced"
        />
        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          <Reveal>
            <div className="glass-strong h-full rounded-4xl p-8">
              <div className="flex items-center gap-3">
                <span className="gradient-brand flex h-11 w-11 items-center justify-center rounded-2xl text-primary-foreground">
                  <Radio size={19} />
                </span>
                <h3 className="text-lg font-semibold">Signal pipeline</h3>
              </div>
              <ol className="mt-6 flex flex-col gap-5">
                {[
                  "Sensors sample at 1 Hz and filter motion artefacts on device.",
                  "Rolling windows compute baselines, variability and trend direction.",
                  "Anomalies are flagged locally before anything leaves the wearable.",
                  "Clean, summarized signals are synced to the secure cloud record.",
                ].map((line, i) => (
                  <li key={line} className="flex gap-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                      {i + 1}
                    </span>
                    <p className="text-sm leading-7 text-muted-foreground">{line}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="glass-strong h-full rounded-4xl p-8">
              <div className="flex items-center gap-3">
                <span className="gradient-brand flex h-11 w-11 items-center justify-center rounded-2xl text-primary-foreground">
                  <Gauge size={19} />
                </span>
                <h3 className="text-lg font-semibold">Decision pipeline</h3>
              </div>
              <ol className="mt-6 flex flex-col gap-5">
                {[
                  "Patient profile and dosing history are attached as context.",
                  "The AI model proposes a dose, timing and monitoring plan.",
                  "Deterministic safety rules validate limits and interactions.",
                  "The final recommendation is stored with its full reasoning trail.",
                ].map((line, i) => (
                  <li key={line} className="flex gap-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                      {i + 1}
                    </span>
                    <p className="text-sm leading-7 text-muted-foreground">{line}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-16">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {outcomes.map((outcome, i) => (
            <Reveal key={outcome.label} delay={i * 0.07}>
              <div className="glass h-full rounded-3xl p-7 text-center">
                <p className="gradient-text font-display text-4xl font-bold">
                  {outcome.metric}
                </p>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{outcome.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="mt-14 flex justify-center">
            <LinkButton to="/architecture" size="lg">
              Explore the architecture
            </LinkButton>
          </div>
        </Reveal>
      </section>
    </SiteLayout>
  );
}
