import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Circle, Download, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { courseCategoryUrl } from '@/lib/courseCategories';
import { defaultSchool, type SchoolProgress } from '@/lib/schoolCredentials';
import { generateCredentialPdf } from '@/lib/certificatePdf';

const longDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

/** Gold card for a credential the learner has earned, with its download. */
export function EarnedCredentialCard({ school, userName }: { school: SchoolProgress; userName: string }) {
  const [saving, setSaving] = useState(false);
  const download = async () => {
    setSaving(true);
    try {
      await generateCredentialPdf({
        userName,
        credential: school.credential,
        schoolName: school.name,
        courseTitles: school.courses.map((course) => course.title),
        awardedDate: longDate(school.earnedAt),
      });
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="rounded-xl border-2 border-eco-gold bg-eco-gold/10 p-4 flex flex-wrap items-center gap-3">
      <span className="w-11 h-11 rounded-full bg-eco-gold flex items-center justify-center flex-shrink-0">
        <Award className="w-5 h-5 text-foreground" aria-hidden="true" />
      </span>
      <div className="flex-1 min-w-[12rem]">
        <p className="font-bold text-foreground leading-snug">{school.credential}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          All {school.total} courses passed{school.earnedAt ? ` · Awarded ${longDate(school.earnedAt)}` : ''}
        </p>
      </div>
      <Button onClick={download} disabled={saving} size="sm" className="gap-2">
        <Download className="w-4 h-4" aria-hidden="true" /> {saving ? 'Saving…' : 'Download credential'}
      </Button>
    </div>
  );
}

interface TrackerProps {
  schools: SchoolProgress[];
  userName: string;
  /** School of the course the learner is currently studying, shown first. */
  activeCategory?: string | null;
}

export function SchoolCredentialTracker({ schools, userName, activeCategory }: TrackerProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  const school = schools.find((s) => s.name === chosen) ?? defaultSchool(schools, activeCategory);
  if (!school) return null;

  return (
    <div className="eco-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span aria-hidden="true" className="w-11 h-11 rounded-lg bg-primary text-primary-foreground flex items-center justify-center text-lg font-black flex-shrink-0">
            {school.letter}
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{school.name}</p>
            <p className="font-bold text-foreground leading-snug">{school.credential}</p>
          </div>
        </div>
        <Select value={school.name} onValueChange={setChosen}>
          <SelectTrigger aria-label="Choose a school" className="w-full sm:w-64 h-auto min-h-10 text-left [&>span]:whitespace-normal">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-w-[calc(100vw-2rem)]">
            {schools.map((s) => (
              <SelectItem key={s.letter} value={s.name}>{s.letter}. {s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {school.total === 0 ? (
        <p className="text-sm text-muted-foreground flex items-center gap-2">
          <GraduationCap className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          Courses for this school are being prepared.
        </p>
      ) : (
        <>
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="font-medium text-foreground">{school.completed} of {school.total} courses passed</span>
              <span className="text-muted-foreground">{school.percent}%</span>
            </div>
            <div
              className="h-2 bg-muted rounded-full overflow-hidden"
              role="progressbar"
              aria-label={`${school.credential} progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={school.percent}
            >
              <div className={`h-full rounded-full transition-all ${school.earned ? 'bg-eco-gold' : 'bg-primary'}`} style={{ width: `${school.percent}%` }} />
            </div>
          </div>

          {school.earned && <EarnedCredentialCard school={school} userName={userName} />}

          <ul className="space-y-1">
            {school.courses.map((course) => (
              <li key={course.id}>
                <Link
                  to={`/module/${course.id}`}
                  className="flex items-center gap-2.5 py-1.5 text-sm no-underline rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {course.done
                    ? <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" aria-label="Passed" />
                    : <Circle className="w-4 h-4 text-muted-foreground flex-shrink-0" aria-label="Not yet passed" />}
                  <span className={course.done ? 'text-muted-foreground' : 'text-foreground'}>{course.title}</span>
                </Link>
              </li>
            ))}
          </ul>

          {!school.earned && (
            <p className="text-xs text-muted-foreground">
              Pass all {school.total} courses to unlock your {school.credential}.{' '}
              <Link to={courseCategoryUrl(school.name)} className="text-primary font-medium">View the school's courses</Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}
