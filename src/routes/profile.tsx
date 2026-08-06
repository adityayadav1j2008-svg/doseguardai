import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Save, UserRound } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/site/navbar";
import { Button } from "@/components/site/button";
import { Reveal } from "@/components/site/reveal";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your Profile — DoseGuard" },
      {
        name: "description",
        content:
          "Manage the patient profile DoseGuard uses to personalize dosage recommendations: age, weight, height and medical conditions.",
      },
      { property: "og:title", content: "Your Profile — DoseGuard" },
      {
        property: "og:description",
        content: "Keep your health profile accurate for better AI dosage guidance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  age: z.number().int().min(0).max(120).nullable(),
  gender: z.string().trim().max(30).nullable(),
  weight_kg: z.number().min(0).max(500).nullable(),
  height_cm: z.number().min(0).max(280).nullable(),
});

function ProfilePage() {
  const { user, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const userId = user?.id;
  const [form, setForm] = useState({
    full_name: "",
    age: "",
    gender: "",
    weight_kg: "",
    height_cm: "",
    conditions: "",
  });
  const [busy, setBusy] = useState(false);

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

  useEffect(() => {
    const profile = profileQuery.data;
    if (!profile) return;
    setForm({
      full_name: profile.full_name ?? "",
      age: profile.age?.toString() ?? "",
      gender: profile.gender ?? "",
      weight_kg: profile.weight_kg?.toString() ?? "",
      height_cm: profile.height_cm?.toString() ?? "",
      conditions: (profile.medical_conditions ?? []).join(", "),
    });
  }, [profileQuery.data]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!userId) return;
    const parsed = profileSchema.safeParse({
      full_name: form.full_name,
      age: form.age ? Number(form.age) : null,
      gender: form.gender || null,
      weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
      height_cm: form.height_cm ? Number(form.height_cm) : null,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }

    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        ...parsed.data,
        medical_conditions: form.conditions
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean)
          .slice(0, 20),
      })
      .eq("id", userId);
    setBusy(false);

    if (error) {
      toast.error("Could not save your profile");
      return;
    }
    toast.success("Profile updated");
    profileQuery.refetch();
  }

  if (loading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-6 pt-32 pb-24">
        <Reveal>
          <div className="flex items-center gap-4">
            <span className="gradient-brand flex h-14 w-14 items-center justify-center rounded-3xl text-primary-foreground">
              <UserRound size={24} />
            </span>
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">
                Your <span className="gradient-text">profile</span>
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                These details personalize every AI dosage recommendation.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <form onSubmit={handleSubmit} className="glass-strong mt-10 rounded-4xl p-8 sm:p-10">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Full name"
                value={form.full_name}
                maxLength={100}
                onChange={(v) => setForm({ ...form, full_name: v })}
              />
              <Field
                label="Email"
                value={profileQuery.data?.email ?? user?.email ?? ""}
                onChange={() => {}}
                disabled
              />
              <Field
                label="Age"
                type="number"
                value={form.age}
                onChange={(v) => setForm({ ...form, age: v })}
              />
              <Field
                label="Gender"
                value={form.gender}
                maxLength={30}
                onChange={(v) => setForm({ ...form, gender: v })}
              />
              <Field
                label="Weight (kg)"
                type="number"
                value={form.weight_kg}
                onChange={(v) => setForm({ ...form, weight_kg: v })}
              />
              <Field
                label="Height (cm)"
                type="number"
                value={form.height_cm}
                onChange={(v) => setForm({ ...form, height_cm: v })}
              />
            </div>

            <label className="mt-4 flex flex-col gap-2">
              <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Medical conditions (comma separated)
              </span>
              <textarea
                value={form.conditions}
                maxLength={500}
                rows={3}
                onChange={(e) => setForm({ ...form, conditions: e.target.value })}
                placeholder="Hypertension, Type 2 diabetes"
                className="w-full resize-none rounded-2xl border border-input bg-background/50 px-4 py-3.5 text-sm placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none"
              />
            </label>

            <Button type="submit" size="lg" disabled={busy} className="mt-7">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Save changes
            </Button>
          </form>
        </Reveal>
      </main>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  maxLength,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  maxLength?: number;
  disabled?: boolean;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      <input
        type={type}
        value={value}
        disabled={disabled}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-2xl border border-input bg-background/50 px-4 text-sm disabled:opacity-60 focus:border-primary/60 focus:outline-none"
      />
    </label>
  );
}
