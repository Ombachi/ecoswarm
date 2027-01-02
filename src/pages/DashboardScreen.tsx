import { useSchoolProgress } from "@/hooks/useSchoolProgress";
import { SchoolCredentialTracker } from "@/components/academy/SchoolCredentialTracker";
import { useState, useEffect, useCallback, useMemo } from "react";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Link, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { useApp } from "@/context/AppContext";
import { SwahiliToggle } from "@/components/common/SwahiliToggle";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { EcoSwarmChatbot } from "@/components/chat/EcoSwarmChatbot";
import { useVisibilityRefetch } from "@/hooks/useVisibilityRefetch";
import { getLatestCourseProgress, CourseProgress } from "@/lib/courseProgress";
import { Moon, Sun, LogOut, GraduationCap, ArrowRight, Play, ChevronRight, CheckCircle2 } from "lucide-react";

export function DashboardScreen() {
  const navigate = useNavigate();
  const { user, isDarkMode, toggleDarkMode, isSwahili, refreshUser, logout } = useApp();
  usePageMeta("Home", "Continue learning climate courses and track your credentials on EcoSwarm.");

  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const schoolProgress = useSchoolProgress(user?.id);

  const loadFeed = useCallback(() => {
    setProgress(getLatestCourseProgress());
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handleVisibilityRefetch = useCallback(() => {
    if (user) {
      refreshUser();
      loadFeed();
    }
  }, [user, refreshUser, loadFeed]);

  useVisibilityRefetch(handleVisibilityRefetch);

  // Cross-reference local progress with database completions
  const completedIds = useMemo(
    () => schoolProgress.data?.completedIds ?? new Set<string>(),
    [schoolProgress.data?.completedIds],
  );

  // Only consider local progress valid if the course has NOT already been passed
  const activeProgress = useMemo(() => {
    if (!progress) return null;
    return completedIds.has(progress.courseId) ? null : progress;
  }, [progress, completedIds]);

  // If no unfinished course in progress, find the next uncompleted course in the curriculum
  const nextUpCourse = useMemo(() => {
    if (activeProgress || !schoolProgress.data?.schools) return null;
    for (const school of schoolProgress.data.schools) {
      const next = school.courses.find((c) => !c.done);
      if (next) {
        return {
          id: next.id,
          title: next.title,
          schoolName: school.name,
        };
      }
    }
    return null;
  }, [activeProgress, schoolProgress.data?.schools]);

  if (!user) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-10 h-10 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
            <p className="text-muted-foreground text-sm">Loading…</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const resumePercent = activeProgress
    ? Math.min(Math.round(((activeProgress.section + 1) / Math.max(activeProgress.total, 1)) * 100), 100)
    : 0;

  return (
    <AppLayout>
      <div className="px-4 pt-4 pb-8 space-y-8">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{user.name}</h1>
            <p className="text-sm text-muted-foreground">{user.location}</p>
          </div>
          <div className="flex items-center gap-2">
            <SwahiliToggle />
            <NotificationBell />
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full bg-muted text-muted-foreground hover:bg-muted/80 transition-all"
              aria-label="Toggle theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={logout}
              className="p-2 rounded-full bg-muted text-muted-foreground hover:bg-destructive/20 hover:text-destructive transition-all"
              title={isSwahili ? "Ondoka" : "Log Out"}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Continue learning Hero */}
        <section>
          <h2 className="font-semibold text-foreground mb-3">{isSwahili ? "Endelea Kusoma" : "Continue learning"}</h2>

          {activeProgress ? (
            <button
              onClick={() => navigate(`/module/${activeProgress.courseId}?section=${activeProgress.section}`)}
              className="eco-card-elevated w-full text-left p-6 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
                <div className="w-full h-full eco-gradient-bg rounded-full blur-2xl" />
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl eco-gradient-bg flex items-center justify-center flex-shrink-0">
                  <Play className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground mb-1">
                    {isSwahili ? "Sehemu" : "Section"} {activeProgress.section + 1} {isSwahili ? "ya" : "of"}{" "}
                    {activeProgress.total}
                  </p>
                  <h3 className="text-lg font-bold text-foreground leading-snug mb-3 line-clamp-2">
                    {activeProgress.courseTitle}
                  </h3>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full eco-gradient-bg rounded-full transition-all"
                      style={{ width: `${resumePercent}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {resumePercent}% {isSwahili ? "imekamilika" : "complete"}
                  </p>
                </div>
              </div>
            </button>
          ) : nextUpCourse ? (
            <button
              onClick={() => navigate(`/module/${nextUpCourse.id}`)}
              className="eco-card-elevated w-full text-left p-6 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-2xl eco-gradient-bg flex items-center justify-center flex-shrink-0">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-primary font-semibold mb-1">
                  {isSwahili ? "Kozi inayofuata" : "Next in your curriculum"} • {nextUpCourse.schoolName}
                </p>
                <h3 className="text-lg font-bold text-foreground leading-snug line-clamp-2">{nextUpCourse.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {isSwahili ? "Bofya kuanza kujifunza" : "Tap to start course"}
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
            </button>
          ) : completedIds.size > 0 ? (
            <button
              onClick={() => navigate("/certificates")}
              className="eco-card-elevated w-full text-left p-6 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-foreground">
                  {isSwahili ? "Umekamilisha kozi zote!" : "All available courses completed!"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {isSwahili ? "Tazama vyeti vyako" : "View your earned credentials and certificates"}
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
            </button>
          ) : (
            <button
              onClick={() => navigate("/courses")}
              className="eco-card-elevated w-full text-left p-6 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-2xl eco-gradient-bg flex items-center justify-center flex-shrink-0">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-foreground">
                  {isSwahili ? "Anza kozi yako ya kwanza" : "Start your first course"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {isSwahili ? "Jifunze na upate cheti" : "Learn climate skills and earn a certificate"}
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
            </button>
          )}
        </section>

        {/* School credentials tracker */}
        {schoolProgress.data && (
          <section aria-labelledby="dashboard-credentials-heading" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 id="dashboard-credentials-heading" className="font-semibold text-foreground">
                {isSwahili ? "Vyeti vya Shule" : "School credentials"}
              </h2>
              <Link to="/certificates" className="text-xs font-medium text-primary inline-flex items-center">
                {isSwahili ? "Vyeti vyangu" : "My Certificates"} <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <SchoolCredentialTracker
              schools={schoolProgress.data.schools}
              userName={user.name}
              activeCategory={schoolProgress.data.schools.find((s) => s.earned)?.name}
            />
          </section>
        )}
      </div>

      <EcoSwarmChatbot />
    </AppLayout>
  );
}
