import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

interface FAQItem {
  q: string;
  a: string;
  category: "Academy & Credentials" | "Corporate Training" | "EcoMarket & Orders";
}

const faqs: FAQItem[] = [
  {
    category: "Academy & Credentials",
    q: "How do individual courses and certificates work?",
    a: "Each course consists of practical, self-paced reading modules followed by a short assessment. Scoring 70% or higher earns an instant digital Certificate of Completion complete with a tamper-proof verification link and QR code.",
  },
  {
    category: "Academy & Credentials",
    q: "What is a School Diploma or Executive Credential?",
    a: "When you successfully complete all prescribed courses within one of our five specialized Schools (A through E), the academy issues an overarching credential—such as the School Diploma in Climate Literacy or the Executive Credential in Green Enterprise & ESG.",
  },
  {
    category: "Academy & Credentials",
    q: "Are the foundational courses free?",
    a: "Yes. Individual foundational courses are open to all registered learners at no cost. You only need a free EcoSwarm account to start learning and earning shareable digital certificates.",
  },
  {
    category: "Corporate Training",
    q: "Can organizations train their workforce or ESG teams?",
    a: "Yes. Through our 'Train Your Team' program, we provide corporate cohorts, team progress tracking, tailored sustainability and ESG curriculum, and consolidated invoice billing for businesses across East Africa.",
  },
  {
    category: "EcoMarket & Orders",
    q: "How do I purchase items from the EcoMarket and EcoMerch?",
    a: "Select your chosen product, click Buy, enter your delivery details, and approve the instant M-Pesa STK push prompt on your phone. All transactions are securely processed in Kenya Shillings (KES).",
  },
  {
    category: "EcoMarket & Orders",
    q: "How are shipping, delivery, and refunds handled?",
    a: "Orders are dispatched centrally through our fulfillment desk, with delivery details confirmed via SMS or phone. If an item arrives damaged or defective, report it within 7 days via your Orders tab or at hello@ecoswarm.co.ke for an immediate replacement or M-Pesa refund.",
  },
];

export function LandingFAQ() {
  return (
    <section id="faq" className="py-14 md:py-20 bg-muted/30 border-t border-border/40">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 md:mb-14">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full inline-block mb-3">
            Got Questions?
          </span>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight text-foreground">Frequently Asked Questions</h2>
          <p className="text-muted-foreground mt-3 text-base md:text-lg max-w-xl mx-auto">
            Everything you need to know about the Climate Academy, credentials, corporate training, and EcoMarket
            orders.
          </p>
        </div>

        <Accordion type="single" collapsible className="w-full space-y-3">
          {faqs.map((f, i) => (
            <AccordionItem
              key={f.q}
              value={`item-${i}`}
              className="bg-card border border-border/60 rounded-xl px-5 shadow-xs transition-colors data-[state=open]:border-primary/40"
            >
              <AccordionTrigger className="text-left font-semibold text-foreground py-4 hover:no-underline hover:text-primary transition-colors">
                <span className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider hidden sm:inline-block">
                    [{f.category}]
                  </span>
                  {f.q}
                </span>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed pb-4 pt-1 text-sm md:text-base border-t border-border/30">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
