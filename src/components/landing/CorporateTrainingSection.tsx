import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Copy, FileText, Mail, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  corporateTrainingSchema, prepareTrainingEmail, TEAM_SIZES,
  TRAINING_EMAIL, TRAINING_FOCUS_AREAS, TRAINING_REQUESTS,
  type CorporateTrainingEnquiry,
} from '@/lib/corporateTraining';

type FormValues = Omit<CorporateTrainingEnquiry, 'teamSize'> & { teamSize: string };
const initialValues: FormValues = {
  contactName: '', company: '', email: '', role: '', phone: '', teamSize: '',
  focus: '', requests: [], notes: '', consent: false,
};

export function CorporateTrainingSection() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<ReturnType<typeof prepareTrainingEmail> | null>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const reviewRef = useRef<HTMLDivElement>(null);

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues(previous => ({ ...previous, [key]: value }));
    setErrors(previous => ({ ...previous, [key]: '' }));
    setDraft(null);
    setCopyStatus('');
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = corporateTrainingSchema.safeParse(values);
    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      result.error.issues.forEach(issue => { nextErrors[String(issue.path[0])] ||= issue.message; });
      setErrors(nextErrors);
      setDraft(null);
      return;
    }
    setErrors({});
    setDraft(prepareTrainingEmail(result.data));
    requestAnimationFrame(() => reviewRef.current?.focus());
  };

  const error = (key: keyof FormValues) => errors[key] && (
    <p id={`training-${key}-error`} className="text-xs text-destructive mt-1">{errors[key]}</p>
  );
  const inputProps = (key: keyof FormValues) => ({
    id: `training-${key}`,
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? `training-${key}-error` : undefined,
  });

  const copyDraft = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(`To: ${TRAINING_EMAIL}\nSubject: ${draft.subject}\n\n${draft.body}`);
      setCopyStatus('Copied. Paste into your email and send it to EcoSwarm.');
    } catch {
      setCopyStatus('Copy is unavailable. Select the draft text below and paste it into your email.');
    }
  };

  return (
    <section id="corporate-training" aria-labelledby="corporate-training-heading" className="py-14 md:py-20 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-5 rounded-3xl border border-border overflow-hidden bg-card">
          <div className="lg:col-span-2 bg-primary text-primary-foreground p-6 sm:p-8 lg:p-10">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest mb-6">
              <Building2 className="w-4 h-4" aria-hidden="true" /> For organisations
            </span>
            <h2 id="corporate-training-heading" className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Train your team.<br />Build climate skills.
            </h2>
            <p className="mt-5 text-primary-foreground/85 leading-relaxed">
              Exploring a Corporate ESG Package? Tell us what your organisation needs, from green enterprise skills to a programme across the five Schools.
            </p>
            <ul className="mt-8 space-y-6">
              {[
                { Icon: Users, title: 'Learn together', text: 'Request a custom cohort for your team.' },
                { Icon: FileText, title: 'Plan your billing', text: 'Ask about group billing or invoice payments.' },
                { Icon: Building2, title: 'Choose your focus', text: 'Start with Green Enterprise and ESG, or explore another School.' },
              ].map(({ Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div><p className="font-semibold">{title}</p><p className="text-sm text-primary-foreground/80 mt-1">{text}</p></div>
                </li>
              ))}
            </ul>
            <p className="text-xs text-primary-foreground/75 mt-8 leading-relaxed">Training scope, availability, pricing and payment arrangements are agreed after your enquiry. No payment is taken here.</p>
          </div>

          <div className="lg:col-span-3 p-6 sm:p-8 lg:p-10 min-w-0">
            <h3 className="text-xl font-bold">Tell us about your team</h3>
            <p className="text-sm text-muted-foreground mt-2 mb-6">No account needed. Prepare a request, then send it using your email app. Required fields are marked *.</p>
            <form onSubmit={submit} noValidate className="space-y-5" aria-label="Corporate training enquiry">
              {Object.values(errors).some(Boolean) && <p role="alert" className="text-sm text-destructive">Please check the highlighted fields before preparing your enquiry.</p>}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="training-contactName">Contact name *</Label><Input {...inputProps('contactName')} autoComplete="name" maxLength={100} value={values.contactName} onChange={e => update('contactName', e.target.value)} required />{error('contactName')}</div>
                <div className="space-y-2"><Label htmlFor="training-company">Company name *</Label><Input {...inputProps('company')} autoComplete="organization" maxLength={150} value={values.company} onChange={e => update('company', e.target.value)} required />{error('company')}</div>
                <div className="space-y-2"><Label htmlFor="training-email">Work email *</Label><Input {...inputProps('email')} type="email" autoComplete="email" maxLength={254} value={values.email} onChange={e => update('email', e.target.value)} required />{error('email')}</div>
                <div className="space-y-2"><Label htmlFor="training-role">Your role (optional)</Label><Input {...inputProps('role')} autoComplete="organization-title" maxLength={100} value={values.role} onChange={e => update('role', e.target.value)} />{error('role')}</div>
                <div className="space-y-2"><Label htmlFor="training-phone">Phone number (optional)</Label><Input {...inputProps('phone')} type="tel" autoComplete="tel" maxLength={30} value={values.phone} onChange={e => update('phone', e.target.value)} />{error('phone')}</div>
                <div className="space-y-2">
                  <Label htmlFor="training-teamSize">Estimated team size *</Label>
                  <Select value={values.teamSize} onValueChange={value => update('teamSize', value)}>
                    <SelectTrigger {...inputProps('teamSize')} aria-required="true"><SelectValue placeholder="Choose team size" /></SelectTrigger>
                    <SelectContent>{TEAM_SIZES.map(size => <SelectItem key={size} value={size}>{size} people</SelectItem>)}</SelectContent>
                  </Select>{error('teamSize')}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="training-focus">Training focus *</Label>
                <Select value={values.focus} onValueChange={value => update('focus', value)}>
                  <SelectTrigger {...inputProps('focus')} aria-required="true" className="h-auto min-h-10 text-left [&>span]:whitespace-normal [&>span]:line-clamp-none"><SelectValue placeholder="Choose a School or custom programme" /></SelectTrigger>
                  <SelectContent className="max-w-[calc(100vw-3rem)]">{TRAINING_FOCUS_AREAS.map(focus => <SelectItem key={focus} value={focus}>{focus}</SelectItem>)}</SelectContent>
                </Select>{error('focus')}
              </div>
              <fieldset aria-describedby={errors.requests ? 'training-requests-error' : undefined}>
                <legend className="text-sm font-medium mb-3">What would you like to request? *</legend>
                <div className="flex flex-wrap gap-x-5 gap-y-3">
                  {TRAINING_REQUESTS.map((request, index) => (
                    <div key={request} className="flex items-center gap-2">
                      <Checkbox id={`training-request-${index}`} checked={values.requests.includes(request)} onCheckedChange={checked => update('requests', checked === true ? [...values.requests, request] : values.requests.filter(item => item !== request))} />
                      <Label htmlFor={`training-request-${index}`} className="font-normal">{request}</Label>
                    </div>
                  ))}
                </div>{error('requests')}
              </fieldset>
              <div className="space-y-2"><Label htmlFor="training-notes">Training goals or preferred dates (optional)</Label><Textarea {...inputProps('notes')} maxLength={1000} rows={3} value={values.notes} onChange={e => update('notes', e.target.value)} placeholder="Tell us about your team's goals, timing or procurement requirements." />{error('notes')}</div>
              <div>
                <div className="flex items-start gap-3">
                  <Checkbox {...inputProps('consent')} className="mt-0.5" checked={values.consent} onCheckedChange={checked => update('consent', checked === true)} />
                  <Label htmlFor="training-consent" className="font-normal text-sm leading-relaxed">I agree to EcoSwarm contacting me about this training enquiry. *</Label>
                </div>{error('consent')}
                <p className="text-xs text-muted-foreground mt-2">This is not a marketing subscription. <Link to="/privacy-policy" className="underline underline-offset-2">Privacy Policy</Link></p>
              </div>
              <Button type="submit" className="w-full sm:w-auto gap-2">Prepare training enquiry <ArrowRight className="w-4 h-4" aria-hidden="true" /></Button>
              <p className="text-xs text-muted-foreground">Your request is not stored on this website. You must send the email to complete your enquiry.</p>
            </form>

            {draft && (
              <div ref={reviewRef} tabIndex={-1} className="mt-6 p-4 sm:p-5 rounded-xl border border-primary/25 bg-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <p role="status" className="font-semibold">Your email draft is ready — not sent yet.</p>
                <p className="text-sm text-muted-foreground mt-2">Open your email app and send the request to <span className="break-all">{TRAINING_EMAIL}</span>. If no email app opens, copy the draft below.</p>
                <div className="flex flex-wrap gap-3 mt-4">
                  <Button asChild className="gap-2"><a href={draft.href}><Mail className="w-4 h-4" aria-hidden="true" />Open email app</a></Button>
                  <Button variant="outline" onClick={copyDraft} className="gap-2"><Copy className="w-4 h-4" aria-hidden="true" />Copy enquiry</Button>
                </div>
                {copyStatus && <p role="status" className="text-sm mt-3">{copyStatus}</p>}
                <details className="mt-4 text-sm">
                  <summary className="cursor-pointer font-medium">View email draft</summary>
                  <p className="mt-3 break-words font-medium">{draft.subject}</p>
                  <pre className="whitespace-pre-wrap break-words font-sans text-muted-foreground mt-2">{draft.body}</pre>
                </details>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}