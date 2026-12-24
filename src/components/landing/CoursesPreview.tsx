import { motion } from "framer-motion";
import { GraduationCap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLandingNav } from "@/hooks/useLandingNav";
import { SCHOOLS, courseCategoryUrl } from "@/lib/courseCategories";

export function CoursesPreview() {
  const go = useLandingNav();

  return (
    <section id="courses" className="py-14 md:py-20 bg-muted/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 md:mb-12">
          <div className="max-w-2xl">
            <span className="eco-badge mb-4 inline-flex">
              <GraduationCap className="w-3.5 h-3.5" /> Climate Academy
            </span>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight">Five schools, one Climate Academy</h2>
            <p className="text-muted-foreground mt-3 md:text-lg">
              Choose a school, take its courses and earn a certificate for each one you pass.
            </p>
          </div>
          <Button variant="outline" onClick={() => go("/courses")}>
            Browse all courses <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SCHOOLS.map((school, i) => (
            <motion.article
              key={school.letter}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="border border-border rounded-lg bg-card p-6 flex flex-col"
            >
              <span
                aria-hidden="true"
                className="w-12 h-12 rounded-lg bg-primary text-primary-foreground flex items-center justify-center text-xl font-black mb-5"
              >
                {school.letter}
              </span>
              <h3 className="font-bold text-lg leading-snug mb-2">{school.name}</h3>
              <p className="text-sm text-muted-foreground flex-1">{school.focus}</p>
              <Button className="mt-5 w-full" onClick={() => go(courseCategoryUrl(school.name))}>
                Explore School <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
