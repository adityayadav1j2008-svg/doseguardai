import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/chat/")({
  head: () => ({
    meta: [
      { title: "AI Assistant — DoseGuard" },
      {
        name: "description",
        content:
          "Chat with DoseGuard AI about your dose, vitals and symptoms. Every answer is grounded in your live health data.",
      },
      { property: "og:title", content: "AI Assistant — DoseGuard" },
      {
        property: "og:description",
        content: "An AI assistant grounded in your live vitals and medication schedule.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatIndex,
});

function ChatIndex() {
  const { user, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated || !user) {
      navigate({ to: "/auth", replace: true });
      return;
    }

    let cancelled = false;
    (async () => {
      const { data: existing } = await supabase
        .from("chat_threads")
        .select("id")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(1);

      if (cancelled) return;

      if (existing && existing.length > 0) {
        navigate({
          to: "/chat/$threadId",
          params: { threadId: existing[0]!.id },
          replace: true,
        });
        return;
      }

      const { data: created, error } = await supabase
        .from("chat_threads")
        .insert({ user_id: user.id, title: "New conversation" })
        .select("id")
        .single();

      if (cancelled || error || !created) return;
      navigate({ to: "/chat/$threadId", params: { threadId: created.id }, replace: true });
    })();

    return () => {
      cancelled = true;
    };
  }, [loading, isAuthenticated, user, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}
