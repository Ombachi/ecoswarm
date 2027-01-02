import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Award, ExternalLink, Calendar, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CompletionRow {
  id: string;
  score: number;
  total_questions: number;
  completed_at: string;
  profile?: { name: string; email: string };
  course?: { title: string; category: string };
}

export function AdminCompletionsTab() {
  const [completions, setCompletions] = useState<CompletionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCompletions() {
      setLoading(true);
      // The external database has no direct link between completions and
      // profiles, so the three tables are read separately and joined here.
      const { data, error } = await (supabase as any)
        .from("course_completions")
        .select("*")
        .order("completed_at", { ascending: false })
        .limit(500);

      if (!error && data) {
        const userIds = [...new Set(data.map((c: any) => c.user_id).filter(Boolean))];
        const courseIds = [...new Set(data.map((c: any) => c.module_id || c.course_id).filter(Boolean))];
        const [profilesRes, coursesRes] = await Promise.all([
          userIds.length
            ? supabase.from("profiles").select("user_id, name, email").in("user_id", userIds as string[])
            : Promise.resolve({ data: [] as any[] }),
          courseIds.length
            ? supabase.from("courses").select("id, title, category").in("id", courseIds as string[])
            : Promise.resolve({ data: [] as any[] }),
        ]);
        const profiles = new Map((profilesRes.data || []).map((p: any) => [p.user_id, p]));
        const courses = new Map((coursesRes.data || []).map((c: any) => [c.id, c]));
        setCompletions(
          data.map((c: any) => ({
            ...c,
            profile: profiles.get(c.user_id),
            course: courses.get(c.module_id || c.course_id),
          })),
        );
      }
      setLoading(false);
    }
    fetchCompletions();
  }, []);

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Award className="w-5 h-5 text-primary" />
          Course Completions & Issued Certificates ({completions.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground py-6 text-center">Loading completions...</p>
        ) : completions.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">No completions recorded yet.</p>
        ) : (
          <div className="divide-y divide-border/40">
            {completions.map((c) => (
              <div key={c.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm text-foreground">
                      {c.profile?.name || "EcoWarrior"}
                    </p>
                    {c.score != null && (
                      <Badge variant="outline" className="text-[10px]">
                        {c.score}% score
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {c.course?.title || "Climate Academy Course"} • {c.profile?.email || ""}
                  </p>
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    {new Date(c.completed_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <a
                  href={`/verify/${c.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  Verify <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
