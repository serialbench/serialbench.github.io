/**
 * schema.org JSON-LD for the Serialbench site.
 *
 * Every page carries a WebSite node (from Layout.astro); blog posts add a
 * BlogPosting node and a BreadcrumbList node (from BlogPostLayout.astro).
 *
 * `datePublished` is anchored at midnight UTC with an explicit `+00:00`
 * offset: the blog front matter carries a calendar date only, matching the
 * publication date the RSS feed and NewsML-G2 emission derive from it.
 */

export type JsonLdObject = Record<string, unknown>;

export function serializeJsonLd(block: JsonLdObject): string {
  // `<` is escaped so no string value can close the script element.
  return JSON.stringify(block).replace(/</g, '\\u003c');
}

export function websiteJsonLd(input: {
  siteUrl: string;
  name: string;
  description: string;
}): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${input.siteUrl.replace(/\/$/, '')}/#website`,
    name: input.name,
    url: input.siteUrl,
    description: input.description,
  };
}

/** `YYYY-MM-DD` (or an ISO timestamp) → `YYYY-MM-DDT00:00:00+00:00`. */
export function blogDatePublished(date: string): string {
  return `${date.slice(0, 10)}T00:00:00+00:00`;
}

export interface BlogPostingInput {
  title: string;
  description?: string;
  /** Calendar date `YYYY-MM-DD`, as in the post front matter. */
  date: string;
  authors?: string[];
  /** Absolute URL of the post page (the canonical URL, trailing slash). */
  canonicalUrl: string;
  /** Absolute site root URL (`https://www.serialbench.org/`). */
  siteUrl: string;
  /** GitHub organisation URL for the project. */
  orgUrl: string;
  /** Absolute URL of the publisher logo image. */
  logoUrl: string;
  /** Absolute URL of the blog listing page. */
  blogUrl: string;
  siteName: string;
}

export function blogPostJsonLd(input: BlogPostingInput): JsonLdObject[] {
  const authors =
    input.authors && input.authors.length > 0 ? input.authors : [input.siteName];
  const datePublished = blogDatePublished(input.date);

  const posting: JsonLdObject = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${input.canonicalUrl}#article`,
    headline: input.title,
    description: input.description,
    datePublished,
    dateModified: datePublished,
    inLanguage: 'en',
    url: input.canonicalUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': input.canonicalUrl },
    author: authors.map((name) => ({
      '@type': 'Organization',
      name,
      url: input.orgUrl,
      sameAs: [input.orgUrl],
    })),
    publisher: {
      '@type': 'Organization',
      name: input.siteName,
      url: input.siteUrl,
      logo: { '@type': 'ImageObject', url: input.logoUrl },
    },
    image: input.logoUrl,
    articleSection: 'Blog',
    isPartOf: { '@type': 'Blog', '@id': input.blogUrl },
  };

  const breadcrumbs: JsonLdObject = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${input.canonicalUrl}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: input.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: input.blogUrl },
      { '@type': 'ListItem', position: 3, name: input.title, item: input.canonicalUrl },
    ],
  };

  return [posting, breadcrumbs];
}
