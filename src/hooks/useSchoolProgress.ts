import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { schoolProgress, type CourseCompletion, type CredentialCourse } from '@/lib/schoolCredentials';

/** The signed-in learner's progress toward each school's credential. */
export function useSchoolProgress(userId: string | undefined) {
  return useQuery({
    queryKey: ['school-progress', userId],
    enabled: !!userId,
    queryFn: async () => {
      const [courses, completions] = await Promise.all([
        supabase.from('courses').select('id,title,category').eq('is_active', true).order('sort_order'),
        supabase.from('course_completions').select('module_id,completed_at').eq('user_id', userId!),
      ]);
      if (courses.error) throw courses.error;
      if (completions.error) throw completions.error;
      const done = (completions.data || []) as CourseCompletion[];
      return {
        schools: schoolProgress((courses.data || []) as CredentialCourse[], done),
        courses: (courses.data || []) as CredentialCourse[],
        completedIds: new Set(done.map((c) => c.module_id)),
        certificateCount: done.length,
      };
    },
  });
}
