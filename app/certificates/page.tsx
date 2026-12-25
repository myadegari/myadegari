import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { ArchiveHeader } from "@/components/shared/archive-header";
import { CredlyProfileLink } from "@/components/shared/credly-profile-link";
import { AnimatedSection } from "@/fx/animated-section";
import {
  CERTIFICATES_META,
  OG_IMAGE,
  SITE_NAME,
  certificatesCollectionJsonLd,
  serializeJsonLd,
} from "@/lib/seo";
import { CertificatesList } from "./CertificatesList";

const { title, description } = CERTIFICATES_META;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/certificates" },
  openGraph: {
    type: "website",
    url: "/certificates",
    siteName: SITE_NAME,
    title,
    description,
    locale: "en_US",
    alternateLocale: ["fa_IR"],
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [OG_IMAGE],
  },
};

export default function CertificatesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(certificatesCollectionJsonLd()),
        }}
      />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <AnimatedSection burstScale={0.5}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <ArchiveHeader section="certificates" />
              <CredlyProfileLink />
            </div>
          </AnimatedSection>
          <div className="mt-6 rounded-lg bg-card p-4 text-card-foreground ring-1 ring-foreground/10 sm:p-6">
            <CertificatesList />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
