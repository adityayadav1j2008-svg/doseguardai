import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Clock, FileWarning, HeartCrack, Pill, UserX } from "lucide-react";
import { PageHero, SiteLayout } from "@/components/site/site-layout";
import { Reveal, SectionHeading } from "@/components/site/reveal";
import { LinkButton } from "@/components/site/button";

export const Route = createFileRoute("/problem")({
  head: () => ({
    meta: [
      { title: "The Problem — Medication Dosing Errors | DoseGuard" },
      {
        name: "description",
        content:
          "Static dosing charts ignore real-time physiology. See why medication errors remain one of the most common preventable harms in healthcare.",
      },
      { property: "og:title", content: "The Problem — Medication Dosing Errors" },
      {
        property: "og:description",
        content: "Why static dosing fails patients and how real-time physiology changes it.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProblemPage,
});

const problems = [
  {
    icon: Pill,
    title: "One-size-fits-all dosing",
    body: "Labels are written for a population average. Weight, age, renal function and current physiology all shift the safe window — yet the printed number stays the same.",
  },
  {
    icon: Clock,
    title: "Missed and doubled doses",
    body: "Adherence collapses without feedback. Patients forget, take a second dose 'to be safe', or stack medications with overlapping active ingredients.",
  },
  {
    icon: HeartCrack,
    title: "Silent deterioration",
    body: "Adverse reactions often show first in vitals — rising heart rate, falling oxygen saturation — hours before a patient feels anything is wrong.",
  },
  {
    icon: FileWarning,
    title: "Fragmented records",
    body: "Dosing history lives in memory, paper notes and disconnected apps, so clinicians rarely see the full picture during a consultation.",
  },
  {
    icon: UserX,
    title: "No continuous supervision",
    body: "Between appointments, nobody is watching. Home care and chronic therapy run essentially unmonitored for weeks at a time.",
  },
  {
    icon: AlertTriangle,
    title: "Late escalation",
    body: "By the time symptoms are severe enough to trigger a hospital visit, the reversible window has often already closed.",
  },
];

const impacts = [
  { value: "1 in 20", label: "Patients affected by preventable medication harm" },
  { value: "50%", label: "Chronic patients not adherent to therapy" },
  { value: "$42B", label: "Annual global cost of medication errors" },
  { value: "6–8h", label: "Typical delay before an adverse reaction is noticed" },
];

function ProblemPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="The problem"
        title="Medication is still dosed"
        highlight="blind"
        description="Every hour, therapy decisions are made without knowing what the patient's body is actually doing. That gap is where preventable harm lives."
      />

      <section className="mx-auto w-full max-w-7xl px-6 pb-20">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {impacts.map((impact, i) => (
            <Reveal key={impact.label} delay={i * 0.07}>
              <div className="glass h-full rounded-3xl p-7 text-center">
                <p className="gradient-text font-display text-4xl font-bold">{impact.value}</p>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{impact.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-16">
        <SectionHeading
          eyebrow="Failure modes"
          title="Six ways dosing"
          highlight="goes wrong"
          description="These failures compound: an unmonitored patient on a static dose with fragmented records has no safety net at all."
        />
        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {problems.map((problem, i) => (
            <Reveal key={problem.title} delay={(i % 3) * 0.07}>
              <div className="glass card-hover h-full rounded-3xl p-7">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/12 text-destructive">
                  <problem.icon size={21} />
                </span>
                <h3 className="mt-6 text-lg font-semibold">{problem.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{problem.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-16">
        <Reveal>
          <div className="glass-strong rounded-4xl p-10 text-center sm:p-14">
            <h2 className="text-3xl font-bold sm:text-4xl">
              The data already exists. <span className="gradient-text">Nobody reads it.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-muted-foreground">
              Consumer wearables capture heart rate and oxygen saturation continuously, but
              that stream never reaches the dosing decision. DoseGuard closes that loop.
            </p>
            <div className="mt-9 flex justify-center">
              <LinkButton to="/solution" size="lg">
                See the solution
              </LinkButton>
            </div>
          </div>
        </Reveal>
      </section>
    </SiteLayout>
  );
}
