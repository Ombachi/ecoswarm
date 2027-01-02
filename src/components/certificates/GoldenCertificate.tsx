import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, ArrowRight, Download, Share2, ExternalLink, X, Linkedin, Check } from 'lucide-react';
import { courseCategoryUrl } from '@/lib/courseCategories';
import type { NextStep } from '@/lib/schoolCredentials';
import { Confetti } from '@/components/common/Confetti';
import { generateCertificatePdf } from '@/lib/certificatePdf';
import { DigitalCertificate } from '@/components/certificates/DigitalCertificate';
import { CourseRecommendations } from '@/components/commerce/CourseRecommendations';

interface GoldenCertificateProps {
  userName: string;
  courseTitle: string;
  completionDate: Date;
  certId: string;
  /** The course's school, shown on the certificate and used to suggest shop items. */
  schoolName?: string | null;
  points?: number;
  /** Where the learner goes next in the course's school, when it has one. */
  nextStep?: NextStep | null;
  /** Leaves the certificate and opens the given page. */
  onGo?: (path: string) => void;
  onClose: () => void;
}

export function GoldenCertificate({ userName, courseTitle, completionDate, certId, schoolName, nextStep, onGo, onClose }: GoldenCertificateProps) {
  const [showConfetti] = useState(true);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const dateStr = completionDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const verifyUrl = `${window.location.origin}/verify/${certId}`;

  const linkedInCaption = encodeURIComponent(
    `I just leveled up my climate action skills at the EcoSwarm Climate Academy! 🌍 Check out my '${courseTitle}' badge. From anxiety to action — join the swarm! #EcoSwarm #ClimateAction`
  );
  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verifyUrl)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${linkedInCaption}&url=${encodeURIComponent(verifyUrl)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${courseTitle} Certificate - EcoSwarm`,
          text: `I completed "${courseTitle}" at EcoSwarm Climate Academy!`,
          url: verifyUrl,
        });
      } catch {}
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await generateCertificatePdf({ userName, courseTitle, completionDate: dateStr, certId, schoolName });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-background/95 backdrop-blur-sm overflow-y-auto">
      {showConfetti && <Confetti />}

      <div className="min-h-screen flex flex-col items-center justify-start p-4 pt-8">
        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full bg-muted text-muted-foreground hover:bg-muted/80 z-10">
          <X className="w-5 h-5" />
        </button>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="text-center mb-6"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[hsl(var(--eco-gold))] to-[hsl(var(--eco-orange))] flex items-center justify-center mx-auto mb-4">
            <Award className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-black text-foreground">Congratulations! 🎉</h1>
          <p className="text-muted-foreground">Your certificate is ready</p>
        </motion.div>

        {/* Certificate */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="w-full max-w-3xl mb-8"
        >
          <DigitalCertificate
            userName={userName}
            courseTitle={courseTitle}
            completionDate={dateStr}
            certId={certId}
            schoolName={schoolName}
          />
        </motion.div>

        {/* Next step in School track */}
        {nextStep && onGo && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="w-full max-w-md mb-6"
          >
            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-3 text-center">
              {nextStep.kind === 'next' ? (
                <>
                  <p className="text-xs text-muted-foreground">
                    {nextStep.passed} of {nextStep.school.total} courses passed in {nextStep.school.name}
                  </p>
                  <button
                    onClick={() => onGo(`/module/${nextStep.course.id}`)}
                    className="w-full eco-button-primary py-3.5 px-4 flex items-center justify-center gap-2 text-left"
                  >
                    <span className="min-w-0 font-semibold">Continue to Next Course: {nextStep.course.title}</span>
                    <ArrowRight className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <p className="font-bold text-foreground">You have passed every course in {nextStep.school.name}.</p>
                  <p className="text-sm text-muted-foreground">You have earned the {nextStep.school.credential}.</p>
                  <button
                    onClick={() => onGo('/certificates')}
                    className="w-full eco-button-primary py-3.5 px-4 flex items-center justify-center gap-2"
                  >
                    <Award className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                    Claim Your Professional Certificate
                  </button>
                </>
              )}
              <button
                onClick={() => onGo(courseCategoryUrl(nextStep.school.name))}
                className="w-full py-1 text-xs font-medium text-primary hover:underline"
              >
                View School Track
              </button>
            </div>
          </motion.div>
        )}

        {/* Recommended goods: prominently visible immediately */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="w-full max-w-md mb-6"
        >
          <CourseRecommendations category={schoolName} />
        </motion.div>

        {/* Compact Certificate Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="w-full max-w-md space-y-3 pb-8"
        >
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="w-full eco-button-primary py-3.5 flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" />
            {downloading ? 'Downloading…' : 'Download Certificate (PDF)'}
          </button>

          {/* Clean 3-button share row */}
          <div className="grid grid-cols-3 gap-2">
            <a
              href={linkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="eco-button-secondary py-2.5 flex items-center justify-center gap-1.5 text-xs no-underline"
            >
              <Linkedin className="w-4 h-4 text-[#0077b5]" /> LinkedIn
            </a>
            <button
              onClick={handleShare}
              className="eco-button-secondary py-2.5 flex items-center justify-center gap-1.5 text-xs"
            >
              <Share2 className="w-4 h-4" /> Share
            </button>
            <button
              onClick={handleCopyLink}
              className="eco-button-secondary py-2.5 flex items-center justify-center gap-1.5 text-xs"
            >
              {copied ? <Check className="w-4 h-4 text-primary" /> : <ExternalLink className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Back to Climate Academy
          </button>
        </motion.div>
      </div>
    </div>
  );
}
