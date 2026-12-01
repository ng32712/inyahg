import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'December 2026',
    paragraphs: [
      'CraftedLabs collects only the information needed to deliver digital files, authenticate your account via Firebase Authentication, and send newsletter notes when you explicitly opt in.',
      'We do not sell personal email addresses, and you may unsubscribe from updates at any time.',
      'Paid product purchases redirect to Nestuge, which handles checkout processing under its own privacy and payment security standards.',
    ],
  },
  terms: {
    title: 'Terms of Use',
    updated: 'December 2026',
    paragraphs: [
      'Digital templates, spreadsheets, and guides from CraftedLabs are licensed for personal or single-business operational use unless otherwise noted on a specific product page.',
      'Redistributing, reselling, or packaging CraftedLabs templates as competing template kits is not permitted.',
      'Free resources are provided directly by CraftedLabs, while paid editions are processed externally via Nestuge.',
    ],
  },
  refund: {
    title: 'Refund Policy',
    updated: 'December 2026',
    paragraphs: [
      'Because digital files are accessible immediately upon purchase, please review the format, compatibility list, and included modules before completing checkout.',
      'If a file arrives corrupted, fails to match its documented contents, or you run into a technical issue we cannot resolve, contact hello@craftedlabs.store within 14 days for assistance.',
      'For purchases completed through Nestuge, any applicable refund or payment inquiry is coordinated with Nestuge order records.',
    ],
  },
} as const;

export default function LegalPage() {
  const { type } = useParams<{ type: 'privacy' | 'terms' | 'refund' }>();
  const policy = POLICIES[type ?? 'privacy'] ?? POLICIES.privacy;

  return (
    <div className="pt-28 pb-24 min-h-[75vh] bg-[#FAF9F5] px-5">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E56B5D] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to CraftedLabs
        </Link>
        <h1 className="font-serif-editorial font-medium text-3xl md:text-5xl text-[#23242B]">
          {policy.title}
        </h1>
        <p className="text-xs text-[#6B6A64]">Last updated {policy.updated}</p>
        <div className="space-y-4 text-base text-[#6B6A64] leading-relaxed pt-2">
          {policy.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
