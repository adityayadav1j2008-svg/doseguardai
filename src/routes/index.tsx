import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Activity,
  BrainCircuit,
  Cpu,
  HeartPulse,
  LineChart,
  ShieldCheck,
  Sparkles,
  Watch,
} from "lucide-react";
import { SiteLayout } from "@/components/site/site-layout";
import { Reveal, SectionHeading } from "@/components/site/reveal";
import { LinkButton } from "@/components/site/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DoseGuard — AI Wearable for Safe, Adaptive Dosing" },
      {
        name: "description",
        content:
          "DoseGuard pairs a continuous-vitals wearable with an AI decision engine to recommend safe, personalized medication doses in real time.",
      },
      { property: "og:title", content: "DoseGuard — AI Wearable for Safe, Adaptive Dosing" },
      {
        property: "og:description",
        content:
          "Continuous vitals monitoring plus an AI dosage engine with clinical safety guardrails.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const stats = [
  { value: "1.3M+", label: "Annual dosing-error injuries" },
  { value: "24/7", label: "Continuous vitals capture" },
  { value: "<2s", label: "AI recommendation latency" },
  { value: "99.2%", label: "Guardrail compliance rate" },
];

const features = [
  {
    icon: Watch,
    title: "Medical-grade wearable",
    body: "Optical heart-rate, SpO₂, skin temperature and motion sensors stream vitals every second from a lightweight wrist unit.",
  },
  {
    icon: BrainCircuit,
    title: "Adaptive AI engine",
    body: "A Gemini-powered reasoning layer converts raw physiology plus patient history into a defensible dose recommendation.",
  },
  {
    icon: ShieldCheck,
    title: "Clinical guardrails",
    body: "Hard ceilings, interaction checks and escalation rules run before any suggestion reaches the patient or clinician.",
  },
  {
    icon: LineChart,
    title: "Longitudinal insight",
    body: "Trends, adherence and response curves are tracked so therapy can be tuned instead of guessed.",
  },
  {
    icon: Activity,
    title: "Real-time alerting",
    body: "Threshold breaches trigger instant notifications to the patient, caregiver and care team simultaneously.",
  },
  {
    icon: Cpu,
    title: "Edge + cloud hybrid",
    body: "Safety-critical checks run on-device; heavier inference and history live in a secure cloud backend.",
  },
];

const steps = [
  {
    title: "Sense",
    body: "The wearable captures heart rate, oxygen saturation, temperature and activity continuously.",
  },
  {
    title: "Reason",
    body: "The AI engine correlates live vitals with weight, age, conditions and prior doses.",
  },
  {
    title: "Guard",
    body: "Recommendations pass through pharmacological safety rules before being surfaced.",
  },
  {
    title: "Act",
    body: "Patients receive a clear dose and timing; clinicians receive the reasoning trail.",
  },
];

function Home() {
  return (
    <SiteLayout>
      <section className="relative mx-auto w-full max-w-7xl px-6 pt-8 pb-24">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[38rem] w-[38rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[140px]" />
        <div className="relative grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase"
            >
              <Sparkles size={13} className="text-primary" />
              AI healthcare wearable platform
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.05 }}
              className="mt-7 text-5xl leading-[1.05] font-bold tracking-tight sm:text-7xl"
            >
              The right dose,
              <br />
              <span className="gradient-text">every single time.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12 }}
              className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground"
            >
              DoseGuard fuses a continuous-vitals wearable with an AI decision engine, so
              medication is adjusted to the body's real-time state instead of a static chart
              on a label.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18 }}
              className="mt-10 flex flex-wrap gap-3"
            >
              <LinkButton to="/auth" search={{ mode: "signup" }} size="lg">
                Get started free
              </LinkButton>
              <LinkButton to="/solution" variant="glass" size="lg">
                See how it works
              </LinkButton>
            </motion.div>

            <div className="mt-14 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {stats.map((stat, i) => (
                <Reveal key={stat.label} delay={i * 0.06}>
                  <p className="font-display text-2xl font-bold sm:text-3xl">{stat.value}</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{stat.label}</p>
                </Reveal>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="glass-strong animate-float rounded-4xl p-7">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="gradient-brand flex h-11 w-11 items-center justify-center rounded-2xl text-primary-foreground">
                    <HeartPulse size={20} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Live vitals</p>
                    <p className="text-xs text-muted-foreground">Streaming · device DG-01</p>
                  </div>
                </div>
                <span className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  Stable
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {[
                  { label: "Heart rate", value: "72", unit: "bpm" },
                  { label: "SpO₂", value: "98", unit: "%" },
                  { label: "Temp", value: "36.8", unit: "°C" },
                  { label: "Systolic", value: "118", unit: "mmHg" },
                ].map((metric) => (
                  <div key={metric.label} className="rounded-2xl border border-border/70 p-4">
                    <p className="text-xs text-muted-foreground">{metric.label}</p>
                    <p className="mt-1.5 font-display text-2xl font-bold">
                      {metric.value}
                      <span className="ml-1 text-xs font-medium text-muted-foreground">
                        {metric.unit}
                      </span>
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-3xl border border-primary/25 bg-primary/8 p-5">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase">
                  <Sparkles size={13} /> AI recommendation
                </div>
                <p className="mt-3 text-sm leading-7 text-foreground/90">
                  Vitals within target range. Maintain 400&nbsp;mg every 8&nbsp;hours; next
                  dose at 18:00. Re-evaluate if heart rate exceeds 100&nbsp;bpm.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-24">
        <SectionHeading
          eyebrow="Platform"
          title="Everything needed for"
          highlight="safer therapy"
          description="A closed loop from sensing to recommendation, engineered with clinical safety as the default state rather than an afterthought."
        />
        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <Reveal key={feature.title} delay={(i % 3) * 0.07}>
              <div className="glass card-hover h-full rounded-3xl p-7">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <feature.icon size={21} />
                </span>
                <h3 className="mt-6 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{feature.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-24">
        <SectionHeading eyebrow="Flow" title="Four steps," highlight="one closed loop" />
        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.08}>
              <div className="glass relative h-full rounded-3xl p-7">
                <span className="font-display text-5xl font-bold text-primary/25">
                  0{i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{step.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-20">
        <Reveal>
          <div className="glass-strong relative overflow-hidden rounded-4xl px-8 py-16 text-center sm:px-16">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/25 blur-[110px]" />
            <h2 className="relative text-3xl font-bold sm:text-5xl">
              Start dosing with <span className="gradient-text">evidence, not guesswork</span>
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl text-base leading-8 text-muted-foreground">
              Create an account to explore the dashboard, live vitals history and the AI
              assistant with demo patient data.
            </p>
            <div className="relative mt-9 flex flex-wrap justify-center gap-3">
              <LinkButton to="/auth" search={{ mode: "signup" }} size="lg">
                Create free account
              </LinkButton>
              <LinkButton to="/contact" variant="glass" size="lg">
                Talk to the team
              </LinkButton>
            </div>
          </div>
        </Reveal>
      </section>
    </SiteLayout>
  );
}
