import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import type { Database } from "@/integrations/supabase/types";

type ChatRequestBody = {
  messages?: UIMessage[];
  threadId?: string;
};

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authHeader = request.headers.get("authorization");
        if (!authHeader?.startsWith("Bearer ")) {
          return new Response("Unauthorized", { status: 401 });
        }

        const body = (await request.json()) as ChatRequestBody;
        const messages = body.messages;
        const threadId = body.threadId;
        if (!Array.isArray(messages) || messages.length === 0 || !threadId) {
          return new Response("Messages and threadId are required", { status: 400 });
        }

        const supabaseUrl = process.env["SUPABASE_URL"] ?? "";
        const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? "";
        const supabase = createClient<Database>(supabaseUrl, publishableKey, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: { headers: { Authorization: authHeader } },
        });

        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData.user) {
          return new Response("Unauthorized", { status: 401 });
        }
        const userId = userData.user.id;

        const { data: thread } = await supabase
          .from("chat_threads")
          .select("id")
          .eq("id", threadId)
          .eq("user_id", userId)
          .maybeSingle();
        if (!thread) {
          return new Response("Thread not found", { status: 404 });
        }

        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) {
          return new Response("AI is not configured", { status: 500 });
        }

        const [{ data: profile }, { data: readings }, { data: reminders }] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
          supabase
            .from("health_readings")
            .select("*")
            .eq("user_id", userId)
            .order("recorded_at", { ascending: false })
            .limit(12),
          supabase
            .from("medication_reminders")
            .select("*")
            .eq("user_id", userId)
            .order("scheduled_time", { ascending: true })
            .limit(10),
        ]);

        const latest = readings?.[0];
        const context = [
          profile
            ? `Patient: ${profile.full_name || "Unknown"}; age ${profile.age ?? "n/a"}; gender ${
                profile.gender ?? "n/a"
              }; weight ${profile.weight_kg ?? "n/a"} kg; height ${
                profile.height_cm ?? "n/a"
              } cm; conditions: ${
                profile.medical_conditions?.length
                  ? profile.medical_conditions.join(", ")
                  : "none recorded"
              }.`
            : "No patient profile on record.",
          latest
            ? `Latest vitals (${latest.recorded_at}): heart rate ${latest.heart_rate ?? "n/a"} bpm, SpO2 ${
                latest.spo2 ?? "n/a"
              }%, temperature ${latest.temperature ?? "n/a"} C, last dose ${
                latest.dose_mg ?? "n/a"
              } mg.`
            : "No vitals recorded yet.",
          readings?.length
            ? `Recent trend: ${readings
                .slice(0, 6)
                .map((r) => `${r.heart_rate ?? "-"}bpm/${r.spo2 ?? "-"}%`)
                .join(", ")}.`
            : "",
          reminders?.length
            ? `Medication schedule: ${reminders
                .map((r) => `${r.medicine} ${r.dosage} at ${r.scheduled_time}${r.taken ? " (taken)" : ""}`)
                .join("; ")}.`
            : "",
        ]
          .filter(Boolean)
          .join("\n");

        const systemPrompt = `You are DoseGuard AI, a careful clinical decision-support assistant embedded in a wearable health platform.

Patient context:
${context}

Rules:
- Ground every answer in the vitals and profile above; state clearly when data is missing.
- Give concrete, actionable guidance: dose ranges, timing, monitoring thresholds and warning signs.
- Never exceed standard maximum daily limits for common medications, and flag interactions.
- Escalate to emergency care when vitals suggest danger (e.g. SpO2 below 90%, heart rate above 130 bpm at rest).
- Always close with a short reminder that this is decision support and not a substitute for a licensed clinician.
- Format answers in concise markdown with short sections and bullet points.`;

        const gateway = createLovableAiGatewayProvider(apiKey);

        const lastMessage = messages[messages.length - 1];
        if (lastMessage?.role === "user") {
          const { error: insertError } = await supabase.from("chat_messages").insert({
            thread_id: threadId,
            user_id: userId,
            role: "user",
            parts: lastMessage.parts as never,
            sdk_message_id: lastMessage.id ?? null,
          });
          if (insertError) console.error("Failed to persist user message", insertError);

          const text = lastMessage.parts
            .map((part) => (part.type === "text" ? part.text : ""))
            .join(" ")
            .trim();
          if (text) {
            await supabase
              .from("chat_threads")
              .update({
                title: text.slice(0, 60),
                updated_at: new Date().toISOString(),
              })
              .eq("id", threadId)
              .eq("user_id", userId)
              .eq("title", "New conversation");
          }
        }

        const result = streamText({
          model: gateway("google/gemini-3.6-flash"),
          system: systemPrompt,
          messages: await convertToModelMessages(messages),
        });

        return result.toUIMessageStreamResponse({
          originalMessages: messages,
          onFinish: async ({ responseMessage }) => {
            const { error } = await supabase.from("chat_messages").insert({
              thread_id: threadId,
              user_id: userId,
              role: "assistant",
              parts: responseMessage.parts as never,
              sdk_message_id: responseMessage.id ?? null,
            });
            if (error) console.error("Failed to persist assistant message", error);
            await supabase
              .from("chat_threads")
              .update({ updated_at: new Date().toISOString() })
              .eq("id", threadId)
              .eq("user_id", userId);
          },
        });
      },
    },
  },
});
