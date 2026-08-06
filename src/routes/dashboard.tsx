import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Droplets,
  HeartPulse,
  LogOut,
  Pill,
  Sparkles,
  Thermometer,
  User,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/site/navbar";
import { Button, LinkButton } from "@/components/site/button";
import { Reveal } from "@/components/site/reveal";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Health Dashboard — DoseGuard" },
      {
        name: "description",
        content:
          "Track live vitals, medication schedule and AI dosage recommendations in your personal DoseGuard dashboard.",
      },
      { property: "og:title", content: "Health Dashboard — DoseGuard" },
      {
        property: "og:description",
        content: "Live vitals, medication schedule and AI recommendations in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const userId = user?.id;

  useEffect(() => {
    if (!loading && !isAuthenticated) navigate({ to: "/auth", replace: true });
  }, [loading, isAuthenticated, navigate]);

  const profileQuery = useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const readingsQuery = useQuery({
    queryKey: ["readings", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("health_readings")
        .select("*")
        .eq("user_id", userId!)
        .order("recorded_at", { ascending: false })
        .limit(24);
      if (error) throw error;
      return data ?? [];
    },
  });

  const remindersQuery = useQuery({
    queryKey: ["reminders", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("medication_reminders")
        .select("*")
        .eq("user_id", userId!)
        .order("scheduled_time", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const readings = readingsQuery.data ?? [];
  const latest = readings[0];
  const series = useMemo(() => [...readings].reverse(), [readings]);

  const average = (key: "heart_rate" | "spo2" | "temperature") => {
    const values = readings.map((r) => r[key]).filter((v): v is number => typeof v === "number");
    if (!values.length) return null;
    return values.reduce((a, b) => a + b, 0) / values.length;
  };

  async function toggleReminder(id: string, taken: boolean) {
    const { error } = await supabase
      .from("medication_reminders")
      .update({ taken: !taken })
      .eq("id", id);
    if (error) {
      toast.error("Could not update the reminder");
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["reminders", userId] });
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  if (loading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const profile = profileQuery.data;
  const status = getStatus(latest?.heart_rate, latest?.spo2);

  return (
    <div className="relative min-h-screen">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-6 pt-32 pb-24">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
              Dashboard
            </p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">
              Hello, <span className="gradient-text">{firstName(profile?.full_name)}</span>
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {latest
                ? `Last reading ${formatDateTime(latest.recorded_at)}`
                : "No readings recorded yet"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <LinkButton to="/chat" variant="glass">
              <Sparkles size={16} /> Ask the AI
            </LinkButton>
            <Button variant="ghost" onClick={signOut}>
              <LogOut size={16} /> Sign out
            </Button>
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            icon={HeartPulse}
            label="Heart rate"
            value={latest?.heart_rate ?? null}
            unit="bpm"
            average={average("heart_rate")}
            delay={0}
          />
          <MetricCard
            icon={Droplets}
            label="Oxygen saturation"
            value={latest?.spo2 ?? null}
            unit="%"
            average={average("spo2")}
            delay={0.06}
          />
          <MetricCard
            icon={Thermometer}
            label="Temperature"
            value={latest?.temperature ?? null}
            unit="°C"
            average={average("temperature")}
            delay={0.12}
          />
          <MetricCard
            icon={Pill}
            label="Last dose"
            value={latest?.dose_mg ?? null}
            unit="mg"
            average={average("heart_rate") ? null : null}
            delay={0.18}
          />
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <div className="glass-strong h-full rounded-4xl p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Vitals trend</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Last {series.length} readings
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                >
                  {status.label}
                </span>
              </div>
              <Sparkline
                series={series.map((r) => r.heart_rate ?? 0)}
                secondary={series.map((r) => r.spo2 ?? 0)}
              />
              <div className="mt-6 flex flex-wrap gap-5 text-xs text-muted-foreground">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary" /> Heart rate (bpm)
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> SpO₂ (%)
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="glass-strong flex h-full flex-col rounded-4xl p-8">
              <div className="flex items-center gap-3">
                <span className="gradient-brand flex h-11 w-11 items-center justify-center rounded-2xl text-primary-foreground">
                  <Sparkles size={19} />
                </span>
                <h2 className="text-lg font-semibold">AI recommendation</h2>
              </div>
              <div className="mt-6 flex-1 rounded-3xl border border-primary/25 bg-primary/8 p-6">
                <p className="text-sm leading-7 text-foreground/90">
                  {buildRecommendation(latest?.heart_rate, latest?.spo2, latest?.temperature)}
                </p>
              </div>
              <LinkButton to="/chat" className="mt-6 w-full">
                Open AI assistant <ArrowRight size={16} />
              </LinkButton>
            </div>
          </Reveal>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <Reveal>
            <div className="glass h-full rounded-4xl p-8">
              <h2 className="text-lg font-semibold">Medication schedule</h2>
              <div className="mt-6 flex flex-col gap-3">
                {(remindersQuery.data ?? []).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No reminders scheduled.</p>
                ) : (
                  (remindersQuery.data ?? []).map((reminder) => (
                    <button
                      key={reminder.id}
                      onClick={() => toggleReminder(reminder.id, reminder.taken)}
                      className="flex items-center justify-between rounded-2xl border border-border bg-muted/30 p-4 text-left transition-colors hover:border-primary/40"
                    >
                      <span className="flex items-center gap-3">
                        <CheckCircle2
                          size={19}
                          className={
                            reminder.taken ? "text-emerald-400" : "text-muted-foreground/50"
                          }
                        />
                        <span>
                          <span className="block text-sm font-medium">{reminder.medicine}</span>
                          <span className="block text-xs text-muted-foreground">
                            {reminder.dosage} · {formatTime(reminder.scheduled_time)}
                          </span>
                        </span>
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {reminder.taken ? "Taken" : "Pending"}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="glass h-full rounded-4xl p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <User size={19} />
                </span>
                <h2 className="text-lg font-semibold">Patient profile</h2>
              </div>
              <dl className="mt-6 grid grid-cols-2 gap-4">
                <Detail label="Name" value={profile?.full_name || "—"} />
                <Detail label="Email" value={profile?.email || user?.email || "—"} />
                <Detail label="Age" value={profile?.age ? `${profile.age}` : "—"} />
                <Detail label="Gender" value={profile?.gender || "—"} />
                <Detail
                  label="Weight"
                  value={profile?.weight_kg ? `${profile.weight_kg} kg` : "—"}
                />
                <Detail
                  label="Height"
                  value={profile?.height_cm ? `${profile.height_cm} cm` : "—"}
                />
              </dl>
              <div className="mt-6">
                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Conditions
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(profile?.medical_conditions ?? []).length === 0 ? (
                    <span className="text-sm text-muted-foreground">None recorded</span>
                  ) : (
                    profile!.medical_conditions.map((condition) => (
                      <span
                        key={condition}
                        className="rounded-full border border-border bg-muted/40 px-3.5 py-1.5 text-xs font-medium"
                      >
                        {condition}
                      </span>
                    ))
                  )}
                </div>
              </div>
              <Link
                to="/profile"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                Edit profile <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div className="glass mt-6 rounded-4xl p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                <Activity size={19} />
              </span>
              <h2 className="text-lg font-semibold">Reading history</h2>
            </div>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="text-xs tracking-wider text-muted-foreground uppercase">
                    <th className="pb-3 font-semibold">Recorded</th>
                    <th className="pb-3 font-semibold">Heart rate</th>
                    <th className="pb-3 font-semibold">SpO₂</th>
                    <th className="pb-3 font-semibold">Temp</th>
                    <th className="pb-3 font-semibold">Dose</th>
                  </tr>
                </thead>
                <tbody>
                  {readings.slice(0, 10).map((reading) => (
                    <tr key={reading.id} className="border-t border-border/60">
                      <td className="py-3.5 text-muted-foreground">
                        {formatDateTime(reading.recorded_at)}
                      </td>
                      <td className="py-3.5">{reading.heart_rate ?? "—"} bpm</td>
                      <td className="py-3.5">{reading.spo2 ?? "—"}%</td>
                      <td className="py-3.5">{reading.temperature ?? "—"}°C</td>
                      <td className="py-3.5">{reading.dose_mg ?? "—"} mg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {readings.length === 0 ? (
                <p className="py-6 text-sm text-muted-foreground">No readings recorded yet.</p>
              ) : null}
            </div>
          </div>
        </Reveal>
      </main>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1.5 text-sm font-medium">{value}</dd>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  unit,
  average,
  delay,
}: {
  icon: typeof HeartPulse;
  label: string;
  value: number | null;
  unit: string;
  average: number | null;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass card-hover rounded-3xl p-6"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
        <Icon size={18} />
      </span>
      <p className="mt-5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl font-bold">
        {value ?? "—"}
        <span className="ml-1 text-sm font-medium text-muted-foreground">{unit}</span>
      </p>
      {average != null ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Avg {average.toFixed(1)} {unit}
        </p>
      ) : null}
    </motion.div>
  );
}

function Sparkline({ series, secondary }: { series: number[]; secondary: number[] }) {
  if (series.length < 2) {
    return (
      <p className="mt-8 text-sm text-muted-foreground">
        Not enough readings yet to draw a trend.
      </p>
    );
  }
  const path = (values: number[]) => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    return values
      .map((value, i) => {
        const x = (i / (values.length - 1)) * 100;
        const y = 100 - ((value - min) / range) * 88 - 6;
        return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(" ");
  };

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="mt-8 h-52 w-full">
      <motion.path
        d={path(series)}
        fill="none"
        stroke="var(--primary)"
        strokeWidth={1.4}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        vectorEffect="non-scaling-stroke"
      />
      <motion.path
        d={path(secondary)}
        fill="none"
        stroke="oklch(0.75 0.15 162)"
        strokeWidth={1.2}
        strokeDasharray="3 3"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function getStatus(heartRate?: number | null, spo2?: number | null) {
  if (heartRate == null || spo2 == null) {
    return { label: "No data", className: "bg-muted text-muted-foreground" };
  }
  if (heartRate > 110 || spo2 < 92) {
    return { label: "Needs attention", className: "bg-destructive/15 text-destructive" };
  }
  if (heartRate > 95 || spo2 < 95) {
    return { label: "Monitor", className: "bg-amber-500/15 text-amber-400" };
  }
  return { label: "Stable", className: "bg-emerald-500/15 text-emerald-400" };
}

function buildRecommendation(
  heartRate?: number | null,
  spo2?: number | null,
  temperature?: number | null,
) {
  if (heartRate == null || spo2 == null) {
    return "Connect your wearable to start receiving personalized dosage guidance based on live vitals.";
  }
  if (spo2 < 92 || heartRate > 120) {
    return "Vitals are outside the safe window. Hold the next dose and seek clinical review now — low oxygen saturation or elevated heart rate can indicate an adverse reaction.";
  }
  if (heartRate > 95 || (temperature ?? 0) > 37.8) {
    return "Mild elevation detected. Reduce the next dose to the lower end of your range, hydrate, and re-check vitals in 60 minutes before continuing the normal schedule.";
  }
  return "Vitals are within your target range. Maintain the current dosing schedule and re-evaluate if heart rate exceeds 100 bpm or oxygen saturation drops below 95%.";
}

function firstName(fullName?: string | null) {
  if (!fullName) return "there";
  return fullName.split(" ")[0];
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}
