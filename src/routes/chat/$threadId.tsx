import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { UIMessage } from "ai";
import { LayoutDashboard, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/site/navbar";
import { ChatWindow } from "@/components/chat/chat-window";
import { Button } from "@/components/site/button";

export const Route = createFileRoute("/chat/$threadId")({
  head: () => ({
    meta: [
      { title: "AI Assistant — DoseGuard" },
      {
        name: "description",
        content:
          "Continue your DoseGuard AI conversation with full history and health-aware recommendations.",
      },
      { property: "og:title", content: "AI Assistant — DoseGuard" },
      {
        property: "og:description",
        content: "Health-aware AI conversations with saved history.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatThreadPage,
});

function ChatThreadPage() {
  const { threadId } = Route.useParams();
  const { user, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const userId = user?.id;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) navigate({ to: "/auth", replace: true });
  }, [loading, isAuthenticated, navigate]);

  const threadsQuery = useQuery({
    queryKey: ["chat-threads", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chat_threads")
        .select("*")
        .eq("user_id", userId!)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const messagesQuery = useQuery({
    queryKey: ["chat-messages", threadId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []).map(
        (row) =>
          ({
            id: row.id,
            role: row.role as UIMessage["role"],
            parts: (row.parts ?? []) as UIMessage["parts"],
          }) satisfies UIMessage,
      );
    },
  });

  async function createThread() {
    if (!userId) return;
    const { data, error } = await supabase
      .from("chat_threads")
      .insert({ user_id: userId, title: "New conversation" })
      .select("id")
      .single();
    if (error || !data) {
      toast.error("Could not start a new conversation");
      return;
    }
    await threadsQuery.refetch();
    navigate({ to: "/chat/$threadId", params: { threadId: data.id } });
  }

  async function deleteThread(id: string) {
    const { error } = await supabase.from("chat_threads").delete().eq("id", id);
    if (error) {
      toast.error("Could not delete the conversation");
      return;
    }
    const remaining = (threadsQuery.data ?? []).filter((t) => t.id !== id);
    await threadsQuery.refetch();
    if (id === threadId) {
      if (remaining.length > 0) {
        navigate({ to: "/chat/$threadId", params: { threadId: remaining[0]!.id } });
      } else {
        navigate({ to: "/chat" });
      }
    }
  }

  if (loading || !isAuthenticated || messagesQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const threads = threadsQuery.data ?? [];

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 pt-28 pb-6 sm:px-6">
        <div className="grid h-[calc(100vh-9rem)] gap-4 lg:grid-cols-[280px_1fr]">
          <aside
            className={`glass flex-col rounded-4xl p-4 ${
              sidebarOpen ? "flex" : "hidden"
            } lg:flex`}
          >
            <Button onClick={createThread} className="w-full">
              <Plus size={16} /> New chat
            </Button>
            <div className="mt-4 flex-1 overflow-y-auto pr-1">
              <p className="px-2 pb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                History
              </p>
              <div className="flex flex-col gap-1">
                {threads.map((thread) => (
                  <div
                    key={thread.id}
                    className={`group flex items-center gap-1 rounded-2xl px-1 ${
                      thread.id === threadId ? "bg-primary/12" : "hover:bg-accent/40"
                    }`}
                  >
                    <Link
                      to="/chat/$threadId"
                      params={{ threadId: thread.id }}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex-1 truncate rounded-2xl px-3 py-3 text-sm ${
                        thread.id === threadId
                          ? "font-medium text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {thread.title}
                    </Link>
                    <button
                      onClick={() => deleteThread(thread.id)}
                      aria-label="Delete conversation"
                      className="mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <Link
              to="/dashboard"
              className="mt-3 flex items-center gap-2 rounded-2xl px-3 py-3 text-sm text-muted-foreground hover:text-foreground"
            >
              <LayoutDashboard size={16} /> Back to dashboard
            </Link>
          </aside>

          <section className="glass-strong flex min-h-0 flex-col rounded-4xl p-4 sm:p-5">
            <div className="mb-2 flex items-center justify-between lg:hidden">
              <Button
                variant="glass"
                size="sm"
                onClick={() => setSidebarOpen((open) => !open)}
              >
                {sidebarOpen ? "Hide history" : "History"}
              </Button>
              <Button size="sm" onClick={createThread}>
                <Plus size={15} /> New
              </Button>
            </div>
            <div className="min-h-0 flex-1">
              <ChatWindow
                key={threadId}
                threadId={threadId}
                initialMessages={messagesQuery.data ?? []}
                onActivity={() => {
                  queryClient.invalidateQueries({ queryKey: ["chat-threads", userId] });
                }}
              />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
