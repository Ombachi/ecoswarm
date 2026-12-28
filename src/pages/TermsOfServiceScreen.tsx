import { useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, FileText, ShoppingBag } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { usePageMeta } from "@/hooks/usePageMeta";

const terms = [
  {
   export const updatedTerms = [
  {
    title: "1. Acceptance of these terms",
    paragraphs: [
      "By accessing or using EcoSwarm, you agree to these Terms of Service and our Privacy Policy. If you do not agree, do not use the platform.",
      "You must be legally competent to enter into these terms. If you access or purchase corporate training packages on behalf of an organisation, company, or institution, you confirm that you hold full legal authority to bind that organisation.",
    ],
  },
  {
    title: "2. What EcoSwarm provides",
    paragraphs: [
      "EcoSwarm is an integrated Kenyan climate education and sustainable-commerce platform operating under Kenyan law. Services include:",
    ],
    items: [
      "Climate Academy learning tracks across five specialised Schools (Schools A through E), module assessments, interactive quizzes, progress tracking, and verifiable completion certificates.",
      "Executive Diplomas awarded upon full completion of all prescribed courses within a designated Climate School.",
      "Corporate ESG training packages, bespoke workforce cohorts, team analytics, and corporate invoicing.",
      "Curated EcoMarket and EcoMerch products, sustainable field equipment, and official order fulfilment powered by Safaricom Daraja M-Pesa checkout.",
    ],
  },
  {
    title: "3. Accounts and security",
    paragraphs: [
      "You must provide accurate, current, and complete registration information and keep your contact details updated.",
      "You are solely responsible for all activities occurring under your account and for safeguarding your login credentials. You must immediately notify EcoSwarm at hello@ecoswarm.co.ke of any unauthorised access or security incident.",
    ],
  },
  {
    title: "4. Academy learning and academic integrity",
    paragraphs: [
      "Climate Academy courses, video content, reading materials, and quizzes are provided for personal and authorized organisational learning.",
      "To earn an official course certificate or School Executive Diploma, learners must independently achieve a minimum assessment score of 70%.",
      "Proxy quiz completion, assessment tampering, automated scraping, or misrepresentation of academic credentials is strictly prohibited and constitutes grounds for immediate revocation of issued certificates and account suspension.",
      "While EcoSwarm designs its curricula around international ESG reporting frameworks (such as IFRS S1/S2 and GHG Protocol), completion of an EcoSwarm course does not substitute for independent certified audits or formal legal counsel.",
    ],
  },
  {
    title: "5. Corporate training and group cohorts",
    paragraphs: [
      "Corporate cohorts, custom curricula, and enterprise licenses are governed by individual written proposals or master service agreements alongside these terms.",
      "Unless otherwise agreed in writing, enterprise invoices are payable upon receipt or under approved net terms. EcoSwarm reserves the right to withhold cohort certificates or suspend dashboard access in the event of overdue corporate settlements.",
    ],
  },
  {
    title: "6. EcoMarket and merchandise orders",
    paragraphs: [
      "All product listings, specifications, and prices are quoted in Kenya Shillings (KSh). Listed prices include applicable Kenyan statutory taxes unless expressly indicated otherwise.",
      "EcoSwarm curates, sells, and inspects listed items and merchandise, coordinating all packaging, dispatch, and courier delivery through our central operations team.",
      "An order is confirmed only after full settlement has been verified by the payment processor. EcoSwarm reserves the right to cancel or refund orders due to stock unavailability, pricing errors, or courier delivery limitations.",
    ],
  },
  {
    title: "7. Payments and M-Pesa processing",
    paragraphs: [
      "Payments on EcoSwarm are processed through Safaricom Daraja M-Pesa STK Push or authorized institutional bank settlement.",
      "You authorise EcoSwarm and our licensed payment gateway partners to charge your designated M-Pesa phone number for the exact amount shown at checkout.",
      "EcoSwarm never stores customer M-Pesa PINs or raw payment authentication secrets. Once a transaction is verified, an official confirmation receipt is issued.",
    ],
  },
  {
    title: "8. Delivery, returns, and refunds",
    paragraphs: [
      "Merchandise and marketplace deliveries are dispatched to the physical address, landmark, or designated parcel pickup location specified during checkout.",
      "Delivery timeframes vary by county and courier routing across Kenya. Risk of loss passes to you upon delivery handover.",
      "In accordance with Kenyan consumer protection standards, physical goods arriving defective, damaged, or materially misdescribed must be reported within 48 hours of delivery with photographic evidence to hello@ecoswarm.co.ke.",
      "Digital course enrollments and issued academic credentials are non-refundable once content has been accessed or certificates generated.",
    ],
  },
  {
    title: "9. Acceptable use",
    paragraphs: ["You agree not to misuse EcoSwarm. Specifically, you agree not to:"],
    items: [
      "Falsify identities, M-Pesa payment confirmations, delivery locations, or academic achievements.",
      "Circumvent, breach, or test platform authentication mechanisms or row-level security boundaries.",
      "Scrape, redistribute, or commercially resell Climate Academy curricula, quizzes, or media assets without prior written consent from EcoSwarm.",
      "Introduce viruses, scrapers, automated crawlers, or harmful code into platform systems.",
    ],
  },
  {
    title: "10. Intellectual property",
    paragraphs: [
      "All original logos, brand marks, course syllabi, visual assets, software code, and interface designs are the intellectual property of EcoSwarm or its licensors.",
      "Learners are granted a non-exclusive, non-transferable, revocable personal license to view course materials for educational purposes.",
    ],
  },
  {
    title: "11. Limitation of liability and governing law",
    paragraphs: [
      "To the maximum extent permitted by Kenyan law, EcoSwarm is provided on an 'as-is' and 'as-available' basis without warranties of merchantability or fitness for a particular audit outcome.",
      "EcoSwarm's aggregate liability for any claim arising out of or relating to your use of the platform shall not exceed the amount paid by you to EcoSwarm in the preceding 12 months.",
      "These Terms of Service and any dispute arising from them shall be governed exclusively by the laws of the Republic of Kenya, with disputes submitted to the competent courts of Nairobi, Kenya.",
    ],
  },
];

export function TermsOfServiceScreen() {
  const navigate = useNavigate();
  usePageMeta(
    "Terms of Service",
    "Read the terms governing EcoSwarm Climate Academy courses, certificates, EcoMarket purchases, delivery, and M-Pesa payments."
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
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-primary">EcoSwarm legal</p>
              <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">Terms of Service</h1>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                The terms for learning through the Climate Academy and purchasing sustainable products through EcoMarket.
              </p>
              <p className="mt-3 text-sm text-muted-foreground">Last updated: 6 October 2026</p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-10 grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
            <BookOpen className="h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm font-medium text-foreground">Learn through courses and earn verifiable completion certificates.</p>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
            <ShoppingBag className="h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm font-medium text-foreground">Shop sustainable goods and pay securely through M-Pesa.</p>
          </div>
        </div>

        <article className="space-y-9">
          {terms.map((term) => (
            <section key={term.title} className="border-b border-border pb-9 last:border-0">
              <h2 className="mb-3 text-lg font-bold text-foreground sm:text-xl">{term.title}</h2>
              <div className="space-y-3 text-sm leading-7 text-muted-foreground sm:text-base">
                {term.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {term.items && (
                  <ul className="list-disc space-y-2 pl-5 marker:text-primary">
                    {term.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </article>

        <div className="mt-10 rounded-lg border border-primary/20 bg-primary/5 p-5 text-center">
          <p className="text-sm font-medium text-foreground">
            By using EcoSwarm, you acknowledge that you have read and understood these terms.
          </p>
          <Button variant="link" className="mt-1" onClick={() => navigate("/privacy-policy")}>
            Read the Privacy Policy
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}