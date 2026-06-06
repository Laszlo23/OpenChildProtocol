const SITE_NAME = "KinderStimme Austria";
const SITE_URL = import.meta.env.VITE_SITE_URL ?? "https://kinderstimme.at";

export interface PageMetaOptions {
  title: string;
  description: string;
  path?: string;
  type?: "website" | "article";
  noIndex?: boolean;
}

export function pageMeta({ title, description, path, type = "website", noIndex }: PageMetaOptions) {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`;

  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { name: "author", content: SITE_NAME },
      { name: "keywords", content: "Kinderschutz, Familienrecht, Obsorge, Österreich, Kinder- und Jugendhilfe, Eltern, Kindeswohl" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:locale", content: "de_AT" },
      ...(path ? [{ property: "og:url", content: `${SITE_URL}${path}` }] : []),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: description },
      { name: "robots", content: noIndex ? "noindex, nofollow" : "index, follow" },
    ],
    links: path ? [{ rel: "canonical", href: `${SITE_URL}${path}` }] : [],
  };
}

export { SITE_NAME, SITE_URL };
