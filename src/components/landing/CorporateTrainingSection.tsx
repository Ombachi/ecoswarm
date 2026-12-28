import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building2, CheckCircle2, FileText, Loader2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import {
  corporateTrainingSchema,
  TEAM_SIZES,
  TRAINING_EMAIL,
  TRAINING_FOCUS_AREAS,
  type CorporateTrainingEnquiry,
} from "@/lib/corporateTraining";

type FormValues = Omit<CorporateTrainingEnquiry, "teamSize"> & { teamSize: string };
const initialValues: FormValues = {
  contactName: "",
  company: "",
  email: "",
  phone: "",
  teamSize: "",
  focus: "",
  message: "",
};
type Status = "idle" | "sending" | "sent" | "failed";

export function CorporateTrainingSection() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [sentTo, setSentTo] = useState("");
  // Hidden field that real visitors leave empty.
  const [website, setWebsite] = useState("");

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: "" }));
    if (status === "failed") setStatus("idle");
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;
    const result = corporateTrainingSchema.safeParse(values);
    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        nextErrors[String(issue.path[0])] ||= issue.message;
      });
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const { data, error } = await supabase.functions.invoke("send-training-enquiry", {
        body: { ...result.data, website },
      });
      if (error || !data?.ok) throw error ?? new Error("Not delivered");
      setSentTo(result.data.email);
      setValues(initialValues);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  const error = (key: keyof FormValues) =>
    errors[key] && (
      <p id={`training-${key}-error`} className="text-xs text-destructive mt-1">
        {errors[key]}
      </p>
    );
  const inputProps = (key: keyof FormValues) => ({
    id: `training-${key}`,
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `training-${key}-error` : undefined,
  });

  return (
    <section
      id="corporate-training"
      aria-labelledby="corporate-training-heading"
      className="py-14 md:py-20 scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-5 rounded-3xl border border-border overflow-hidden bg-card">
          <div className="lg:col-span-2 bg-primary text-primary-foreground p-6 sm:p-8 lg:p-10">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest mb-6">
              <Building2 className="w-4 h-4" aria-hidden="true" /> For organisations
            </span>
            <h2
              id="corporate-training-heading"
              className="text-3xl sm:text-4xl font-black tracking-tight leading-tight"
            >
              Future-proof your business in Kenya’s green economy.
            </h2>
            <p className="mt-5 text-primary-foreground/85 leading-relaxed">
              Sustainability, ESG compliance, and active CSR define market access, investor confidence, and regulatory
              standing. Equip your workforce with actionable skills in carbon accounting, circular business, and climate
              governance.
            </p>
            <ul className="mt-8 space-y-6">
              {[
                { Icon: Users, title: "Regulatory & ESG Compliance", text: "Stay ahead of mandatory disclosure." },
                {
                  Icon: FileText,
                  title: "Measurable CSR & Value Creation",
                  text: "Turn CSR spend into verifiable impact.",
                },
                {
                  Icon: Building2,
                  title: "Institutional Credentials for Audits & Tenders",
                  text: "Proof of workforce competence.",
                },
              ].map(({ Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">{title}</p>
                    <p className="text-sm text-primary-foreground/80 mt-1">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="text-xs text-primary-foreground/75 mt-8 leading-relaxed">
              Training scope, availability, pricing and payment arrangements are agreed after your enquiry. No payment
              is taken here.
            </p>
          </div>

          <div className="lg:col-span-3 p-6 sm:p-8 lg:p-10 min-w-0">
            {status === "sent" ? (
              <div role="status" className="h-full flex flex-col items-start justify-center gap-3">
                <CheckCircle2 className="w-10 h-10 text-primary" aria-hidden="true" />
                <h3 className="text-xl font-bold">Thank you — your request has been sent.</h3>
                <p className="text-sm text-muted-foreground">
                  Our team will reply to <span className="break-all font-medium text-foreground">{sentTo}</span>.
                </p>
                <Button variant="outline" onClick={() => setStatus("idle")}>
                  Send another request
                </Button>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-bold">Request training for your team</h3>
                <p className="text-sm text-muted-foreground mt-2 mb-6">
                  No account needed. Required fields are marked *.
                </p>
                <form onSubmit={submit} noValidate className="space-y-5" aria-label="Team training request">
                  {Object.values(errors).some(Boolean) && (
                    <p role="alert" className="text-sm text-destructive">
                      Please check the highlighted fields.
                    </p>
                  )}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="training-contactName">Full name *</Label>
                      <Input
                        {...inputProps("contactName")}
                        autoComplete="name"
                        maxLength={100}
                        value={values.contactName}
                        onChange={(e) => update("contactName", e.target.value)}
                        required
                      />
                      {error("contactName")}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="training-email">Work email *</Label>
                      <Input
                        {...inputProps("email")}
                        type="email"
                        autoComplete="email"
                        maxLength={254}
                        value={values.email}
                        onChange={(e) => update("email", e.target.value)}
                        required
                      />
                      {error("email")}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="training-company">Organisation *</Label>
                      <Input
                        {...inputProps("company")}
                        autoComplete="organization"
                        maxLength={150}
                        value={values.company}
                        onChange={(e) => update("company", e.target.value)}
                        required
                      />
                      {error("company")}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="training-phone">Phone number (optional)</Label>
                      <Input
                        {...inputProps("phone")}
                        type="tel"
                        autoComplete="tel"
                        maxLength={30}
                        value={values.phone}
                        onChange={(e) => update("phone", e.target.value)}
                      />
                      {error("phone")}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="training-teamSize">Team size *</Label>
                      <Select value={values.teamSize} onValueChange={(value) => update("teamSize", value)}>
                        <SelectTrigger {...inputProps("teamSize")} aria-required="true">
                          <SelectValue placeholder="Choose team size" />
                        </SelectTrigger>
                        <SelectContent>
                          {TEAM_SIZES.map((size) => (
                            <SelectItem key={size} value={size}>
                              {size} people
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {error("teamSize")}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="training-focus">School of interest *</Label>
                      <Select value={values.focus} onValueChange={(value) => update("focus", value)}>
                        <SelectTrigger
                          {...inputProps("focus")}
                          aria-required="true"
                          className="h-auto min-h-10 text-left [&>span]:whitespace-normal [&>span]:line-clamp-none"
                        >
                          <SelectValue placeholder="Choose a school" />
                        </SelectTrigger>
                        <SelectContent className="max-w-[calc(100vw-3rem)]">
                          {TRAINING_FOCUS_AREAS.map((focus) => (
                            <SelectItem key={focus} value={focus}>
                              {focus}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {error("focus")}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="training-message">Message (optional)</Label>
                    <Textarea
                      {...inputProps("message")}
                      maxLength={1000}
                      rows={3}
                      value={values.message}
                      onChange={(e) => update("message", e.target.value)}
                    />
                    {error("message")}
                  </div>
                  <input
                    type="text"
                    name="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />
                  {status === "failed" && (
                    <p role="alert" className="text-sm text-destructive">
                      We could not send your request. Please try again, or email us at{" "}
                      <a href={`mailto:${TRAINING_EMAIL}`} className="underline underline-offset-2 break-all">
                        {TRAINING_EMAIL}
                      </a>
                      .
                    </p>
                  )}
                  <Button type="submit" disabled={status === "sending"} className="w-full sm:w-auto gap-2">
                    {status === "sending" ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Sending…
                      </>
                    ) : (
                      <>
                        Send request <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    We only use your details to reply to this request.{" "}
                    <Link to="/privacy-policy" className="underline underline-offset-2">
                      Privacy Policy
                    </Link>
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
