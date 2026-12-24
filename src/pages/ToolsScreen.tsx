import { useState, useEffect } from 'react';
import { CourseCover } from '@/components/common/CourseCover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { COURSE_CATEGORIES } from '@/lib/courseCategories';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';
import { AppLayout } from '@/components/layout/AppLayout';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/integrations/supabase/client';
import { GraduationCap, ChevronRight, BookOpen, Search, Clock } from 'lucide-react';
import { CourseGridSkeleton, EmptyState } from '@/components/common/Skeletons';
import { Pagination } from '@/components/common/Pagination';

const COURSES_PER_PAGE = 9;

export function ToolsScreen() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'All';
  const q = params.get('q') || '';
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  const { user } = useApp();
  usePageMeta('Climate Academy', 'Learn climate and environmental skills with EcoSwarm courses.');
  const [completedModules, setCompletedModules] = useState<string[]>([]);
  const [learningModules, setLearningModules] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const updateParams = (changes: Record<string, string | null>, replace = false) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(changes).forEach(([key, value]) => {
        if (value) next.set(key, value);
        else next.delete(key);
      });
      return next;
    }, { replace });
  };

  useEffect(() => {
    loadContent();
  }, []);

  useEffect(() => {
    if (user) loadCompletions();
  }, [user?.id]);

  const loadContent = async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase.from('courses').select('*').eq('is_active', true).order('sort_order');
      setLearningModules(data || []);
    } catch (error) {
      console.error('Error loading courses:', (error as Error)?.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const loadCompletions = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('course_completions')
      .select('module_id')
      .eq('user_id', user.id);
    setCompletedModules(data?.map((c) => c.module_id) || []);
  };

  const term = q.trim().toLowerCase();
  const filteredModules = learningModules.filter(
    (m) =>
      (category === 'All' || m.category === category) &&
      (!term || `${m.title} ${m.description || ''}`.toLowerCase().includes(term)),
  );
  const pills = ['All', ...COURSE_CATEGORIES];

  return (
    <AppLayout>
      <section className="border-b border-border bg-muted/30">
        <div className="max-w-6xl mx-auto w-full px-4 py-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary mb-2">
            <GraduationCap className="w-4 h-4" /> Climate Academy
          </span>
          <h1 className="text-2xl md:text-4xl font-black tracking-tight text-foreground">Learn climate skills that matter</h1>
          <p className="text-muted-foreground mt-2">Pass the quiz with 70% or more and earn a certificate.</p>
          <div className="relative mt-5 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => updateParams({ q: e.target.value || null, page: null }, true)}
              placeholder="Search courses"
              aria-label="Search courses"
              className="pl-9"
            />
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto hide-scrollbar -mx-4 px-4">
            {pills.map((pill) => (
              <Button
                key={pill}
                variant="outline"
                aria-pressed={category === pill}
                onClick={() => updateParams({ category: pill === 'All' ? null : pill, page: null })}
                className={`px-3 py-1.5 rounded-full text-sm border whitespace-nowrap transition-colors ${category === pill ? 'bg-primary text-primary-foreground border-primary hover:bg-primary hover:text-primary-foreground' : 'bg-card text-muted-foreground border-border hover:text-foreground'}`}
              >
                {pill}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <div className="p-4 space-y-4 pb-24 max-w-6xl mx-auto w-full">
        {isLoading ? (
          <CourseGridSkeleton />
        ) : learningModules.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-7 h-7" />}
            title="No courses published yet"
            description="New climate skills courses are on the way. Check back soon."
          />
        ) : filteredModules.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-7 h-7" />}
            title={term ? 'No courses match your search' : 'Courses for this school are being prepared'}
            description={term ? 'Try a different word or choose another school.' : 'Check back soon, or explore another school.'}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredModules.slice((page - 1) * COURSES_PER_PAGE, page * COURSES_PER_PAGE).map((module: any) => {
              const isCompleted = completedModules.includes(module.id);
              return (
                <article key={module.id} className="border border-border bg-card rounded-lg overflow-hidden flex flex-col">
                  <CourseCover src={module.image_url} title={module.title} />
                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex flex-wrap gap-2 items-center mb-2 text-xs text-muted-foreground">
                      {module.category && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary text-xs h-auto p-0 whitespace-normal text-left"
                          onClick={() => updateParams({ category: module.category, page: null })}
                        >
                          {module.category}
                        </Button>
                      )}
                      {module.duration && (
                        <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{module.duration}</span>
                      )}
                    </div>
                    <h2 className="font-semibold mb-2">{module.title}</h2>
                    <p className="text-sm text-muted-foreground flex-1">{module.description}</p>
                    <Button className="mt-4" onClick={() => navigate(`/module/${module.id}`)}>
                      {isCompleted ? 'Review course' : 'Start learning'}<ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <Pagination
          page={page}
          pageCount={Math.ceil(filteredModules.length / COURSES_PER_PAGE)}
          onPageChange={(p) => { updateParams({ page: p > 1 ? String(p) : null }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        />
      </div>
    </AppLayout>
  );
}
