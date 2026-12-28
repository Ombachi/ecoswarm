import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Database,
  Eye,
  GraduationCap,
  Lock,
  Mail,
  ReceiptText,
  Shield,
  ShoppingBag,
  UserCheck,
} from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { usePageMeta } from "@/hooks/usePageMeta";

const sections = [
  {
    icon: Shield,
    title: "1. Regulatory framework and data controller",
    intro: "EcoSwarm values your privacy and is committed to protecting your personal data in full compliance with the Kenya Data Protection Act, 2019 (KDPA).",
    items: [
      "EcoSwarm acts as the Data Controller in respect of personal information collected through our website, Climate Academy, and EcoMarket.",
      "For queries, subject access requests, or consent withdrawals, contact our Data Protection Office at hello@ecoswarm.co.ke.",
      "We adhere to the statutory principles of lawful processing, purpose limitation, data minimisation, accuracy, and storage limitation under the KDPA.",
    ],
  },
  {
    icon: Database,
    title: "2. Information we collect",
    intro: "We collect only the information necessary to provide education, deliver physical orders, issue credentials, and support corporate training:",
    items: [
      "Account & Profile Data: Full name, email address, password hash, and designated Kenyan county.",
      "Academic Records: Course enrollments, quiz submissions, scores, completion timestamps, and issued certificate IDs.",
      "Corporate ESG Inquiries: Company name, business email, contact person, phone number, estimated team size, and target Climate School focus.",
      "Commerce & Delivery Data: Recipient name, active phone number, delivery county, town, specific landmark, and order history.",
      "Transaction Identifiers: M-Pesa transaction codes, receipt numbers, and billing totals (note: customer M-Pesa PINs are never collected or stored).",
    ],
  },
  {
    icon: UserCheck,
    title: "3. How we use your data",
    intro: "Your information is processed strictly for legitimate operational purposes:",
    items: [
      "To authenticate your identity and synchronize course progress across devices.",
      "To score quizzes, issue verifiable certificates, and maintain verifiable School Executive Diplomas.",
      "To coordinate physical dispatch and delivery of sustainable tools and EcoMerch via local courier services.",
      "To prepare tailored B2B ESG training proposals, group invoices, and E-TIMS tax receipts.",
      "To comply with statutory accounting, tax, anti-fraud, and regulatory record-keeping duties under Kenyan law.",
    ],
    note: "EcoSwarm does not sell, rent, or trade your personal information to third-party advertisers or brokers.",
  },
  {
    icon: GraduationCap,
    title: "4. Public certificate and diploma verification",
    intro: "EcoSwarm certificates and Executive Diplomas feature QR codes and unique verification links designed for employer and stakeholder transparency:",
    items: [
      "The public verification page displays only necessary academic metadata: learner name, course title, issuing School, completion date, and credential ID.",
      "Private personal information such as phone numbers, email addresses, national IDs, and delivery addresses are strictly excluded from public verification views.",
    ],
  },
  {
    icon: ShoppingBag,
    title: "5. Data sharing and service providers",
    intro: "We share data with external parties only where strictly required to deliver our services:",
    items: [
      "Safaricom Daraja M-Pesa: Encrypted phone and billing totals to process payment prompts.",
      "Logistics & Courier Partners: Recipient name, phone number, and delivery landmark to complete physical order drop-offs.",
      "Database & Hosting Infrastructure: Secure cloud data hosting with encrypted transmission (HTTPS/TLS).",
      "Law Enforcement & Regulators: Only where compelled by valid legal process or statutory mandate under Kenyan law.",
    ],
  },
  {
    icon: Lock,
    title: "6. Data retention and security",
    intro: "We implement technical and organizational safeguards to prevent unauthorized access, loss, or alteration:",
    items: [
      "Academic credentials and completion records are retained indefinitely so learners and employers can validate certificates at any time.",
      "M-Pesa transaction logs and tax records are retained for statutory periods required by the Kenya Revenue Authority (KRA).",
      "Inactive user accounts and unconfirmed leads may be archived or securely expunged in line with our data retention schedule.",
    ],
  },
  {
    icon: Eye,
    title: "7. Your rights under the Kenya Data Protection Act",
    intro: "Under the KDPA (2019), Kenyan citizens and residents enjoy enforceable data rights:",
    items: [
      "Right to be informed regarding how your personal information is processed.",
      "Right to access your personal data held in our systems.",
      "Right to rectification of false, inaccurate, or outdated personal details.",
      "Right to erasure ('right to be forgotten') of data no longer required for legitimate or statutory purposes.",
      "Right to object to processing or withdraw consent at any time without retroactive penalty.",
    ],
  },
  {
    icon: Mail,
    title: "8. Contacting the Data Protection Office",
    intro: "To exercise any statutory right or submit an inquiry regarding our data handling practices:",
    items: [
      "Email: hello@ecoswarm.co.ke",
      "Physical Operations: Nairobi, Kenya",
      "If you believe your data rights have been violated and we have not resolved your concern, you retain the right to lodge a complaint with the Office of the Data Protection Commissioner (ODPC Kenya).",
    ],
  },
];


export function PrivacyPolicyScreen() {
  const navigate = useNavigate();
  usePageMeta(
    "Privacy Policy",
    "Learn how EcoSwarm handles account, learning, certificate, EcoMarket, delivery, and M-Pesa transaction information."
  );

  return (
    <PublicLayout>
      <header className="border-b border-border bg-muted/30">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
          <Button variant="ghost" size="sm" className="mb-6 -ml-3 gap-2" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-primary">EcoSwarm legal</p>
              <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">Privacy Policy</h1>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                How we collect, use, protect, and retain information across the Climate Academy and EcoMarket.
              </p>
              <p className="mt-3 text-sm text-muted-foreground">Last updated: 6 October 2026</p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-10 border-l-4 border-primary pl-5">
          <div className="mb-2 flex items-center gap-2 font-semibold text-foreground">
            <BookOpen className="h-5 w-5 text-primary" />
            Privacy in plain language
          </div>
          <p className="text-sm leading-7 text-muted-foreground sm:text-base">
            EcoSwarm uses your information to help you learn, receive certificates, buy sustainable products, and manage your orders. We collect only what is reasonably needed for those services and our legal obligations.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {sections.map((section) => (
            <section key={section.title} className="rounded-lg border border-border bg-card p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <section.icon className="h-5 w-5 text-primary" />
                </div>
                <h2 className="text-lg font-bold text-foreground">{section.title}</h2>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">{section.intro}</p>
              {section.items.length > 0 && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground marker:text-primary">
                  {section.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
              {section.note && <p className="mt-4 text-sm font-medium leading-6 text-foreground">{section.note}</p>}
            </section>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}