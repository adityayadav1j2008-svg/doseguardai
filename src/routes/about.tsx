import { createFileRoute } from "@tanstack/react-router";
import { Compass, Heart, Microscope, Users } from "lucide-react";
import { PageHero, SiteLayout } from "@/components/site/site-layout";
import { Reveal, SectionHeading } from "@/components/site/reveal";
import { LinkButton } from "@/components/site/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Our Mission | DoseGuard" },
      {
        name: "description",
        content:
          "DoseGuard is built by engineers and clinicians working to make medication dosing responsive to real physiology instead of population averages.",
      },
      { property: "og:title", content: "About — Our Mission | DoseGuard" },
      {
        property: "og:description",
        content: "The team and principles behind adaptive, evidence-driven dosing.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const values = [
  {
    icon: Heart,
    title: "Patient safety first",
    body: "If a recommendation cannot be justified, it is not shown. Guardrails are deterministic and never delegated to a model.",
  },
  {
    icon: Microscope,
    title: "Evidence over intuition",
    body: "Every suggestion is traceable to measured vitals, documented history and published dosing limits.",
  },
  {
    icon: Users,
    title: "Clinicians in the loop",
    body: "DoseGuard augments professional judgement. It surfaces reasoning rather than hiding it behind a number.",
  },
  {
    icon: Compass,
    title: "Access by design",
    body: "Remote and under-resourced settings benefit most from continuous supervision, so the platform is built to run lean.",
  },
];

const milestones = [
  { year: "Phase 1", title: "Sensing prototype", body: "Wrist-worn PPG and thermal prototype with on-device filtering." },
  { year: "Phase 2", title: "Decision engine", body: "AI reasoning layer paired with deterministic pharmacological guardrails." },
  { year: "Phase 3", title: "Connected platform", body: "Secure per-patient record, dashboard and AI assistant." },
  { year: "Phase 4", title: "Clinical validation", body: "Structured studies with partner clinics and regulatory groundwork." },
];

function AboutPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="About"
        title="Building dosing that"
        highlight="listens to the body"
        description="DoseGuard started from a simple observation: the data needed to dose safely already exists, it just never reaches the decision."
      />

      <section className="mx-auto w-full max-w-7xl px-6 py-16">
        <div className="grid gap-5 md:grid-cols-2">
          {values.map((value, i) => (
            <Reveal key={value.title} delay={(i % 2) * 0.08}>
              <div className="glass card-hover h-full rounded-3xl p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <value.icon size={21} />
                </span>
                <h3 className="mt-6 text-lg font-semibold">{value.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{value.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-16">
        <SectionHeading eyebrow="Roadmap" title="How the platform" highlight="came together" />
        <div className="mt-16 flex flex-col gap-5">
          {milestones.map((milestone, i) => (
            <Reveal key={milestone.title} delay={i * 0.06}>
              <div className="glass flex flex-col gap-3 rounded-3xl p-7 sm:flex-row sm:items-center sm:gap-8">
                <span className="gradient-text font-display text-lg font-bold whitespace-nowrap">
                  {milestone.year}
                </span>
                <div>
                  <h3 className="text-base font-semibold">{milestone.title}</h3>
                  <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
                    {milestone.body}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-16">
        <Reveal>
          <div className="glass-strong rounded-4xl p-10 text-center sm:p-14">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Want to <span className="gradient-text">collaborate?</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-muted-foreground">
              We work with clinicians, researchers and care providers who want dosing decisions
              grounded in continuous data.
            </p>
            <div className="mt-9 flex justify-center">
              <LinkButton to="/contact" size="lg">
                Get in touch
              </LinkButton>
            </div>
          </div>
        </Reveal>
      </section>
    </SiteLayout>
  );
}
