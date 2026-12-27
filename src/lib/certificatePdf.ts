import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { issuingSchool } from '@/lib/courseCategories';

interface CertificateData {
  userName: string;
  courseTitle: string;
  completionDate: string;
  certId: string;
  schoolName?: string | null;
  issuingOrganization?: string;
}

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function generateCertificatePdf(data: CertificateData): Promise<void> {
  const org = data.issuingOrganization || 'EcoSwarm Climate Academy';
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = 297;
  const H = 210;

  // Background
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, H, 'F');

  // Top band
  doc.setFillColor(23, 79, 43);
  doc.rect(0, 0, W, 6, 'F');
  doc.setFillColor(0, 128, 128);
  doc.rect(W / 2, 0, W / 2, 6, 'F');

  // Double border
  doc.setDrawColor(23, 79, 43);
  doc.setLineWidth(0.8);
  doc.rect(10, 12, W - 20, H - 22, 'S');
  doc.setDrawColor(190, 160, 70);
  doc.setLineWidth(0.3);
  doc.rect(13, 15, W - 26, H - 28, 'S');

  // Logo (real image asset, never a glyph)
  const logo = await loadImageAsDataUrl('/pwa-icon-512.png');
  if (logo) {
    doc.addImage(logo, 'PNG', W / 2 - 11, 22, 22, 22);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(23, 79, 43);
  doc.text('ECOSWARM', W / 2, 51, { align: 'center' });

  doc.setFontSize(24);
  doc.setTextColor(30, 30, 30);
  doc.text('CERTIFICATE OF COMPLETION', W / 2, 65, { align: 'center' });

  doc.setDrawColor(190, 160, 70);
  doc.setLineWidth(0.6);
  doc.line(W / 2 - 30, 70, W / 2 + 30, 70);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(120, 120, 120);
  doc.text('This certifies that', W / 2, 83, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(30);
  doc.setTextColor(25, 25, 25);
  doc.text(data.userName, W / 2, 98, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(120, 120, 120);
  doc.text('has successfully completed', W / 2, 110, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(23, 79, 43);
  const titleLines = doc.splitTextToSize(data.courseTitle, W - 90) as string[];
  doc.text(titleLines, W / 2, 122, { align: 'center' });

  const afterTitle = 122 + titleLines.length * 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(0, 110, 110);
  const school = issuingSchool(data.schoolName);
  doc.text(school ? `Issued by the ${school}` : 'EcoSwarm Climate Academy', W / 2, afterTitle, { align: 'center' });

  // Footer details
  const baseY = H - 42;
  doc.setDrawColor(215, 215, 215);
  doc.setLineWidth(0.3);
  doc.line(25, baseY - 4, 110, baseY - 4);
  doc.line(W - 110, baseY - 4, W - 25, baseY - 4);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(40, 40, 40);
  doc.text('Date of completion', 25, baseY + 1);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(110, 110, 110);
  doc.text(data.completionDate, 25, baseY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(40, 40, 40);
  doc.text('Credential ID', 25, baseY + 14);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(110, 110, 110);
  doc.text(data.certId.toUpperCase(), 25, baseY + 19);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(40, 40, 40);
  doc.text('Issuing organization', W - 25, baseY + 1, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(110, 110, 110);
  doc.text(org, W - 25, baseY + 6, { align: 'right' });
  doc.text('ecoswarm.co.ke', W - 25, baseY + 11, { align: 'right' });

  // QR verification
  const verifyUrl = `${window.location.origin}/verify/${data.certId}`;
  try {
    const qr = await QRCode.toDataURL(verifyUrl, { width: 320, margin: 1 });
    doc.addImage(qr, 'PNG', W / 2 - 14, baseY - 6, 28, 28);
    doc.setFontSize(7);
    doc.setTextColor(130, 130, 130);
    doc.text('Scan to verify', W / 2, baseY + 26, { align: 'center' });
  } catch {
    doc.setFontSize(8);
    doc.setTextColor(130, 130, 130);
    doc.text(`Verify at ${verifyUrl}`, W / 2, baseY + 10, { align: 'center' });
  }

  // Bottom band
  doc.setFillColor(23, 79, 43);
  doc.rect(0, H - 6, W, 6, 'F');
  doc.setFillColor(0, 128, 128);
  doc.rect(W / 2, H - 6, W / 2, 6, 'F');

  doc.save(`EcoSwarm-Certificate-${data.certId.slice(0, 8)}.pdf`);
}


interface CredentialData {
  userName: string;
  credential: string;
  schoolName: string;
  courseTitles: string[];
  awardedDate: string;
}

/** Gold school credential, awarded for passing every course in a school. */
export async function generateCredentialPdf(data: CredentialData): Promise<void> {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = 297;
  const H = 210;
  const gold: [number, number, number] = [190, 160, 70];

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, H, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 0, W, 6, 'F');
  doc.rect(0, H - 6, W, 6, 'F');
  doc.setDrawColor(...gold);
  doc.setLineWidth(1.4);
  doc.rect(10, 12, W - 20, H - 24, 'S');
  doc.setDrawColor(23, 79, 43);
  doc.setLineWidth(0.3);
  doc.rect(14, 16, W - 28, H - 32, 'S');

  const logo = await loadImageAsDataUrl('/pwa-icon-512.png');
  if (logo) doc.addImage(logo, 'PNG', W / 2 - 10, 21, 20, 20);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(23, 79, 43);
  doc.text('ECOSWARM CLIMATE ACADEMY', W / 2, 48, { align: 'center' });

  doc.setFontSize(22);
  doc.setTextColor(30, 30, 30);
  const titleLines = doc.splitTextToSize(data.credential.toUpperCase(), W - 70) as string[];
  doc.text(titleLines, W / 2, 61, { align: 'center' });
  let y = 61 + titleLines.length * 9;

  doc.setDrawColor(...gold);
  doc.setLineWidth(0.6);
  doc.line(W / 2 - 30, y - 4, W / 2 + 30, y - 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(120, 120, 120);
  doc.text('Awarded to', W / 2, y + 5, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(25, 25, 25);
  doc.text(data.userName, W / 2, y + 19, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(120, 120, 120);
  doc.text(`for passing all ${data.courseTitles.length} courses of the ${data.schoolName}`, W / 2, y + 29, { align: 'center' });

  doc.setFontSize(9);
  doc.setTextColor(70, 70, 70);
  const courseLines = doc.splitTextToSize(data.courseTitles.join('  \u2022  '), W - 80) as string[];
  doc.text(courseLines.slice(0, 5), W / 2, y + 39, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(40, 40, 40);
  doc.text('Date awarded', 25, H - 30);
  doc.text('Issuing organization', W - 25, H - 30, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(110, 110, 110);
  doc.text(data.awardedDate, 25, H - 25);
  doc.text('EcoSwarm Climate Academy', W - 25, H - 25, { align: 'right' });
  doc.text('ecoswarm.co.ke', W - 25, H - 20, { align: 'right' });

  doc.save(`EcoSwarm-${data.credential.replace(/[^A-Za-z0-9]+/g, '-')}.pdf`);
}
