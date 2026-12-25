import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { ProfileHero } from "@/components/profile/profile-hero";
import { AboutSection } from "@/components/profile/about-section";
import { ExperienceSection, EducationSection } from "@/components/profile/timeline-sections";
import { ProjectsSection } from "@/components/profile/projects-section";
import { CertificatesSection } from "@/components/profile/certificates-section";
import { ContactSection } from "@/components/profile/contact-section";
import { RightRail } from "@/components/profile/right-rail";
import {
  PERSON_ID,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID,
  latestContentDate,
  serializeJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const profilePageJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${SITE_URL}/#profilepage`,
  url: `${SITE_URL}/`,
  name: `${SITE_NAME} — Portfolio`,
  description: SITE_DESCRIPTION,
  isPartOf: { "@id": WEBSITE_ID },
  mainEntity: { "@id": PERSON_ID },
  inLanguage: "en",
  dateModified: latestContentDate(),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(profilePageJsonLd) }}
      />
      <div className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <ProfileHero />
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            {/* Mobile order: quick contact (order 1) sits above this column,
                languages (order 4) below it. At lg the rail becomes a real
                block again and source order puts this column first. */}
            <main className="order-3 min-w-0 space-y-6 lg:order-none">
              <AboutSection />
              <ExperienceSection />
              <EducationSection />
              {/* <SkillsSection /> */}
              <ProjectsSection />
              <CertificatesSection />
              <ContactSection />
            </main>
            <RightRail />
          </div>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
