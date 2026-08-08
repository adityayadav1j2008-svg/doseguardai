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

type FollowUpStatus = "Pending review" | "Scheduled follow-up" | "In observation" | "Resolved";
type Severity = "Low" | "Moderate" | "High";

type HealthRecord = {
  id: string;
  patientName: string;
  reportText: string;
  severity: Severity;
  date: string;
  department: string;
  conditionType: string;
  diagnosis: string;
  triage: string;
  recommendation: string;
  followUpStatus: FollowUpStatus;
  clinicianNote: string;
};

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

  const [followUpByRecord, setFollowUpByRecord] = useState<
    Record<string, { status: FollowUpStatus; note: string }>
  >({});
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState<"all" | Severity>("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [conditionFilter, setConditionFilter] = useState("all");
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [followUpStatusInput, setFollowUpStatusInput] = useState<FollowUpStatus>(
    "Scheduled follow-up",
  );
  const [clinicianNoteInput, setClinicianNoteInput] = useState(
    "Initial review complete. Continue routine monitoring.",
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem("doseguard-followup-records");
    if (!stored) return;

    try {
      const parsed = JSON.parse(stored) as Record<string, { status: FollowUpStatus; note: string }>;
      setFollowUpByRecord(parsed);
    } catch {
      // Ignore invalid persisted follow-up data.
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("doseguard-followup-records", JSON.stringify(followUpByRecord));
  }, [followUpByRecord]);

  const healthRecords = useMemo<HealthRecord[]>(() => {
    return readings.map((reading, index) => {
      const medicalConditions = profileQuery.data?.medical_conditions ?? [];
      const conditionType = medicalConditions[index % Math.max(medicalConditions.length, 1)] ?? "Medication review";
      const department = ["Cardiology", "Endocrinology", "Pulmonology", "General Medicine"][index % 4];
      const baseStatus = getRecordSeverity(reading.heart_rate, reading.spo2, reading.temperature);
      const details = followUpByRecord[reading.id];
      const recommendation = buildRecommendation(
        reading.heart_rate,
        reading.spo2,
        reading.temperature,
      );

      return {
        id: reading.id,
        patientName: profileQuery.data?.full_name || "Sample patient",
        reportText: `${conditionType} review for ${formatDateTime(reading.recorded_at)}; heart rate ${reading.heart_rate ?? "—"} bpm and SpO₂ ${reading.spo2 ?? "—"}%`,
        severity: baseStatus,
        date: reading.recorded_at,
        department,
        conditionType,
        diagnosis: getDiagnosisText(reading.heart_rate, reading.spo2, reading.temperature),
        triage: getTriageLabel(reading.heart_rate, reading.spo2, reading.temperature),
        recommendation,
        followUpStatus: details?.status ?? "Scheduled follow-up",
        clinicianNote: details?.note ?? "Initial review complete. Continue routine monitoring.",
      };
    });
  }, [profileQuery.data, readings, followUpByRecord]);

  const departments = useMemo(
    () => [...new Set(healthRecords.map((record) => record.department))],
    [healthRecords],
  );
  const conditionTypes = useMemo(
    () => [...new Set(healthRecords.map((record) => record.conditionType))],
    [healthRecords],
  );

  const filteredRecords = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return healthRecords.filter((record) => {
      const matchesSearch =
        query.length === 0 ||
        [record.patientName, record.reportText, record.diagnosis, record.conditionType, record.recommendation]
          .join(" ")
          .toLowerCase()
          .includes(query);
      const matchesSeverity = severityFilter === "all" || record.severity === severityFilter;
      const matchesDepartment = departmentFilter === "all" || record.department === departmentFilter;
      const matchesCondition = conditionFilter === "all" || record.conditionType === conditionFilter;
      const matchesDate =
        dateFilter === "all" ||
        (() => {
          const recordDate = new Date(record.date).getTime();
          const now = Date.now();
          const dayMs = 1000 * 60 * 60 * 24;
          if (dateFilter === "7d") return now - recordDate <= 7 * dayMs;
          if (dateFilter === "30d") return now - recordDate <= 30 * dayMs;
          return true;
        })();

      return matchesSearch && matchesSeverity && matchesDepartment && matchesCondition && matchesDate;
    });
  }, [healthRecords, searchTerm, severityFilter, departmentFilter, conditionFilter, dateFilter]);

  useEffect(() => {
    if (filteredRecords.length === 0) {
      setSelectedRecordId(null);
      return;
    }

    if (!selectedRecordId || !filteredRecords.some((record) => record.id === selectedRecordId)) {
      setSelectedRecordId(filteredRecords[0].id);
    }
  }, [filteredRecords, selectedRecordId]);

  useEffect(() => {
    if (!selectedRecordId) return;
    const record = filteredRecords.find((item) => item.id === selectedRecordId) ?? healthRecords[0];
    if (!record) return;

    const status = followUpByRecord[record.id]?.status ?? "Scheduled follow-up";
    const note = followUpByRecord[record.id]?.note ?? "Initial review complete. Continue routine monitoring.";
    setFollowUpStatusInput(status);
    setClinicianNoteInput(note);
  }, [selectedRecordId, filteredRecords, healthRecords, followUpByRecord]);

  const selectedRecord = filteredRecords.find((record) => record.id === selectedRecordId) ?? healthRecords[0] ?? null;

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

  function saveFollowUpUpdate() {
    if (!selectedRecord) {
      return;
    }

    setFollowUpByRecord((current) => ({
      ...current,
      [selectedRecord.id]: {
        status: followUpStatusInput,
        note: clinicianNoteInput.trim() || "Initial review complete. Continue routine monitoring.",
      },
    }));

    toast.success("Follow-up update saved");
  }

  function exportSelectedRecord(format: "csv" | "html" | "pdf") {
    if (!selectedRecord) {
      toast.error("Select a health record before exporting.");
      return;
    }

    const record = {
      patient_name: selectedRecord.patientName,
      report_text: selectedRecord.reportText,
      severity: selectedRecord.severity,
      date: selectedRecord.date,
      department: selectedRecord.department,
      condition_type: selectedRecord.conditionType,
      diagnosis: selectedRecord.diagnosis,
      triage: selectedRecord.triage,
      recommendation: selectedRecord.recommendation,
      follow_up_status: selectedRecord.followUpStatus,
      clinician_note: selectedRecord.clinicianNote,
    };

    if (format === "csv") {
      const rows = [
        Object.keys(record),
        Object.values(record),
      ]
        .map((row) =>
          row
            .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
            .join(","),
        )
        .join("\n");

      downloadGeneratedFile(`doseguard-report-${selectedRecord.id}.csv`, "text/csv;charset=utf-8;", rows);
      return;
    }

    const html = `<!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>DoseGuard Health Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 24px; color: #0f172a; }
            .header { border-bottom: 1px solid #dbe3f0; padding-bottom: 12px; margin-bottom: 20px; }
            .meta { display: grid; grid-template-columns: repeat(2, minmax(200px, 1fr)); gap: 12px; margin: 12px 0 24px; }
            .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 16px; }
            h1 { margin: 0; font-size: 28px; }
            h2 { margin: 0 0 12px; font-size: 18px; }
            p { margin: 0; line-height: 1.6; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>DoseGuard Health Record Report</h1>
            <p>Generated for ${record.patient_name}</p>
          </div>
          <div class="meta">
            <div class="card"><strong>Severity:</strong><br />${record.severity}</div>
            <div class="card"><strong>Date:</strong><br />${formatDateTime(record.date)}</div>
            <div class="card"><strong>Department:</strong><br />${record.department}</div>
            <div class="card"><strong>Condition type:</strong><br />${record.condition_type}</div>
          </div>
          <div class="card"><h2>Diagnosis</h2><p>${record.diagnosis}</p></div>
          <div class="card"><h2>Triage</h2><p>${record.triage}</p></div>
          <div class="card"><h2>Recommendation</h2><p>${record.recommendation}</p></div>
          <div class="card"><h2>Follow-up status</h2><p>${record.follow_up_status}</p></div>
          <div class="card"><h2>Clinician note</h2><p>${record.clinician_note}</p></div>
        </body>
      </html>`;

    if (format === "html") {
      downloadGeneratedFile(
        `doseguard-report-${selectedRecord.id}.html`,
        "text/html;charset=utf-8;",
        html,
      );
      return;
    }

    if (typeof window !== "undefined") {
      const printWindow = window.open("", "_blank", "width=900,height=1200");
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        window.setTimeout(() => printWindow.print(), 300);
      }
    }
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

        <Reveal>
          <div className="glass mt-6 rounded-4xl p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                  Record management
                </p>
                <h2 className="mt-2 text-2xl font-bold">Health record search and filters</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => exportSelectedRecord("html")}
                  className="rounded-full border border-border bg-background/80 px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
                >
                  Export HTML
                </button>
                <button
                  type="button"
                  onClick={() => exportSelectedRecord("csv")}
                  className="rounded-full border border-border bg-background/80 px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => exportSelectedRecord("pdf")}
                  className="rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-95"
                >
                  Export PDF
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              <label className="space-y-2 text-sm text-muted-foreground">
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">Search</span>
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Patient or report text"
                  className="w-full rounded-2xl border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary/60"
                />
              </label>

              <label className="space-y-2 text-sm text-muted-foreground">
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">Severity</span>
                <select
                  value={severityFilter}
                  onChange={(event) => setSeverityFilter(event.target.value as "all" | Severity)}
                  className="w-full rounded-2xl border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary/60"
                >
                  <option value="all">All severities</option>
                  <option value="Low">Low</option>
                  <option value="Moderate">Moderate</option>
                  <option value="High">High</option>
                </select>
              </label>

              <label className="space-y-2 text-sm text-muted-foreground">
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">Date</span>
                <select
                  value={dateFilter}
                  onChange={(event) => setDateFilter(event.target.value)}
                  className="w-full rounded-2xl border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary/60"
                >
                  <option value="all">All</option>
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                </select>
              </label>

              <label className="space-y-2 text-sm text-muted-foreground">
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">Department</span>
                <select
                  value={departmentFilter}
                  onChange={(event) => setDepartmentFilter(event.target.value)}
                  className="w-full rounded-2xl border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary/60"
                >
                  <option value="all">All departments</option>
                  {departments.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-sm text-muted-foreground">
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">Condition</span>
                <select
                  value={conditionFilter}
                  onChange={(event) => setConditionFilter(event.target.value)}
                  className="w-full rounded-2xl border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary/60"
                >
                  <option value="all">All conditions</option>
                  {conditionTypes.map((condition) => (
                    <option key={condition} value={condition}>
                      {condition}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="mt-6 rounded-3xl border border-dashed border-border bg-muted/30 px-5 py-10 text-center text-sm text-muted-foreground">
                No health records match the current search and filters.
              </div>
            ) : (
              <div className="mt-6 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
                <div className="space-y-3">
                  {filteredRecords.map((record) => (
                    <button
                      key={record.id}
                      type="button"
                      onClick={() => setSelectedRecordId(record.id)}
                      className={`w-full rounded-3xl border p-4 text-left transition-colors ${
                        selectedRecord?.id === record.id
                          ? "border-primary/60 bg-primary/8"
                          : "border-border bg-background/70 hover:border-primary/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="rounded-full bg-primary/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                          {record.severity}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                          {record.followUpStatus}
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-semibold">{record.patientName}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{record.reportText}</p>
                      <div className="mt-4 flex flex-wrap gap-3 text-[11px] font-medium text-muted-foreground">
                        <span>{record.department}</span>
                        <span>•</span>
                        <span>{record.conditionType}</span>
                        <span>•</span>
                        <span>{formatDate(record.date)}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {selectedRecord ? (
                  <div className="rounded-3xl border border-border bg-background/80 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-primary/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                        {selectedRecord.severity}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                        {selectedRecord.followUpStatus}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-semibold">{selectedRecord.patientName}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{selectedRecord.reportText}</p>

                    <dl className="mt-5 space-y-3 text-sm">
                      <Detail label="Diagnosis" value={selectedRecord.diagnosis} />
                      <Detail label="Triage" value={selectedRecord.triage} />
                      <Detail label="Recommendation" value={selectedRecord.recommendation} />
                    </dl>

                    <div className="mt-5 space-y-3">
                      <label className="block space-y-2 text-sm text-muted-foreground">
                        <span className="text-xs font-semibold uppercase tracking-[0.2em]">Follow-up status</span>
                        <select
                          value={followUpStatusInput}
                          onChange={(event) => setFollowUpStatusInput(event.target.value as FollowUpStatus)}
                          className="w-full rounded-2xl border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary/60"
                        >
                          <option value="Pending review">Pending review</option>
                          <option value="Scheduled follow-up">Scheduled follow-up</option>
                          <option value="In observation">In observation</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </label>

                      <label className="block space-y-2 text-sm text-muted-foreground">
                        <span className="text-xs font-semibold uppercase tracking-[0.2em]">Clinician note</span>
                        <textarea
                          value={clinicianNoteInput}
                          onChange={(event) => setClinicianNoteInput(event.target.value)}
                          rows={4}
                          className="w-full resize-none rounded-2xl border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary/60"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={saveFollowUpUpdate}
                        className="w-full rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95"
                      >
                        Save update
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </Reveal>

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

function downloadGeneratedFile(filename: string, mimeType: string, content: string) {
  if (typeof window === "undefined") return;
  const blob = new Blob([content], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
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

function getRecordSeverity(
  heartRate?: number | null,
  spo2?: number | null,
  temperature?: number | null,
): Severity {
  if (heartRate == null || spo2 == null) return "Moderate";
  if (spo2 < 92 || heartRate > 120 || (temperature ?? 0) > 38.5) return "High";
  if (heartRate > 95 || spo2 < 95 || (temperature ?? 0) > 37.8) return "Moderate";
  return "Low";
}

function getDiagnosisText(
  heartRate?: number | null,
  spo2?: number | null,
  temperature?: number | null,
) {
  if (heartRate == null || spo2 == null) {
    return "Awaiting complete clinical vitals for diagnosis.";
  }
  if (spo2 < 92 || heartRate > 120) {
    return "Acute monitoring alert: sustained tachycardia and oxygen decline require urgent clinician review.";
  }
  if (heartRate > 95 || (temperature ?? 0) > 37.8) {
    return "Mild clinical deviation detected. Continue close observation and adjust treatment per care plan.";
  }
  return "Stable physiologic response consistent with routine monitoring in the target safety range.";
}

function getTriageLabel(
  heartRate?: number | null,
  spo2?: number | null,
  temperature?: number | null,
) {
  if (heartRate == null || spo2 == null) return "Pending clinician review";
  if (spo2 < 92 || heartRate > 120 || (temperature ?? 0) > 38.5) return "Immediate attention";
  if (heartRate > 95 || spo2 < 95 || (temperature ?? 0) > 37.8) return "Escalate within 24h";
  return "Routine care";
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

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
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
