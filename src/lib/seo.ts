import {
  company,
  contact,
  currentRole,
  education,
  identity,
  portrait,
  positioning,
  school,
  toolkit,
} from "@/data/site";
import { faq } from "@/data/faq";
import { projects, type Project } from "@/data/projects";

export const siteOrigin = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "https://radhikakd.com",
).origin;
export const absoluteUrl = (path: string) =>
  new URL(path, `${siteOrigin}/`).href;
export const siteTitle = "Radhika Daithankar | AI Engineer & Evaradh Founder";
export const siteDescription = positioning.description;
/** The link preview for a page: the homepage's, or a project's own. */
export const socialImageFor = (slug?: string, title?: string) => ({
  url: absoluteUrl(slug ? `/social/${slug}.jpg` : "/social.jpg"),
  width: 1200,
  height: 630,
  alt: title
    ? `${title}, a project by Radhika Daithankar`
    : `Radhika Daithankar. ${positioning.statement}`,
});
export const socialImage = socialImageFor();

const personId = absoluteUrl("/#person");
const websiteId = absoluteUrl("/#website");
// The ids evaradh.com and chintamani-school.org give themselves, so machines
// can join the three sites.
const evaradhId = `${company.url}#org`;
const schoolId = `${school.url}#school`;

export function profileStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: identity.fullName,
        alternateName: new URL(siteOrigin).hostname,
        url: absoluteUrl("/"),
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": absoluteUrl("/#profile"),
        url: absoluteUrl("/"),
        name: siteTitle,
        description: siteDescription,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: identity.fullName,
        givenName: identity.firstName,
        familyName: identity.lastName,
        url: absoluteUrl("/"),
        image: absoluteUrl(portrait.src),
        description: siteDescription,
        jobTitle: [
          "AI engineer",
          "Founder of Evaradh",
          `${currentRole.title} at ${school.name}`,
        ],
        homeLocation: { "@type": "Place", name: identity.location },
        email: `mailto:${contact.email}`,
        sameAs: [contact.linkedin, contact.github, "https://cv.radhikakd.com/"],
        nationality: { "@type": "Country", name: "India" },
        worksFor: [{ "@id": evaradhId }, { "@id": schoolId }],
        alumniOf: education.map((item) => ({
          "@type": "CollegeOrUniversity",
          name: item.school,
        })),
        hasCredential: education.map((item) => ({
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "degree",
          name: item.degree,
          recognizedBy: { "@type": "CollegeOrUniversity", name: item.school },
        })),
        knowsAbout: [
          "Artificial intelligence",
          "Machine learning",
          "Software development",
          "Robotics",
          "School management software",
          ...toolkit.flatMap((set) => set.items),
        ],
      },
      {
        "@type": "Organization",
        "@id": evaradhId,
        name: company.name,
        url: company.url,
        description: company.description,
        founder: { "@id": personId },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Pune",
          addressCountry: "IN",
        },
      },
      {
        "@type": "School",
        "@id": schoolId,
        name: school.name,
        alternateName: school.shortName,
        url: school.url,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Parbhani",
          addressCountry: "IN",
        },
      },
      {
        "@type": "SoftwareApplication",
        "@id": absoluteUrl("/work/school-platform#app"),
        name: "Eve Compass",
        applicationCategory: "EducationalApplication",
        operatingSystem: "Android, iOS",
        description:
          "School management app with an AI assistant for teachers, in use at Chintamani International School.",
        url: absoluteUrl("/work/school-platform"),
        creator: { "@id": personId },
        publisher: { "@id": evaradhId },
      },
      {
        "@type": "FAQPage",
        "@id": absoluteUrl("/#faq"),
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
      {
        "@type": "ItemList",
        "@id": absoluteUrl("/#projects"),
        name: "Selected projects by Radhika Daithankar",
        itemListElement: projects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: project.title,
          url: absoluteUrl(`/work/${project.slug}`),
        })),
      },
    ],
  };
}

export function projectStructuredData(project: Project) {
  const url = absoluteUrl(`/work/${project.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: `${project.title} | ${identity.fullName}`,
        description: project.summary,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": `${url}#project` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "CreativeWork",
        "@id": `${url}#project`,
        name: project.title,
        url,
        description: `${project.summary} ${project.contribution}`,
        creator: {
          "@type": "Person",
          "@id": personId,
          name: identity.fullName,
          url: absoluteUrl("/"),
        },
        keywords: project.tools,
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Radhika Daithankar",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: project.title,
            item: url,
          },
        ],
      },
    ],
  };
}
