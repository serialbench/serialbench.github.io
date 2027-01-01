import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  blogDatePublished,
  blogPostJsonLd,
  serializeJsonLd,
  websiteJsonLd,
} from '../structured-data';

const POSTS_DIR = 'src/pages/blog';
const DATED_POST_RE = /^(\d{4}-\d{2}-\d{2})-(.+)\.md$/;
const BASE_URL = 'https://www.serialbench.org';

const sample = {
  title: 'Sample post',
  description: 'A sample description.',
  date: '2027-01-01',
  authors: ['Serialbench'],
  canonicalUrl: `${BASE_URL}/blog/2027-01-01-sample/`,
  siteUrl: `${BASE_URL}/`,
  orgUrl: 'https://github.com/serialbench',
  logoUrl: `${BASE_URL}/favicon.svg`,
  blogUrl: `${BASE_URL}/blog/`,
  siteName: 'Serialbench',
};

function getDatedPosts() {
  return readdirSync(POSTS_DIR)
    .filter((name) => DATED_POST_RE.test(name))
    .sort()
    .map((name) => {
      const match = name.match(DATED_POST_RE)!;
      return { name, id: `${match[1]}-${match[2]}` };
    });
}

describe('structured data builders', () => {
  it('anchors datePublished at midnight UTC with an explicit offset', () => {
    expect(blogDatePublished('2027-01-01')).toBe('2027-01-01T00:00:00+00:00');
    expect(blogDatePublished('2027-01-01T12:30:00Z')).toBe('2027-01-01T00:00:00+00:00');
  });

  it('builds a BlogPosting with date, author, publisher, image and mainEntityOfPage', () => {
    const [posting] = blogPostJsonLd(sample);
    expect(posting['@context']).toBe('https://schema.org');
    expect(posting['@type']).toBe('BlogPosting');
    expect(posting['@id']).toBe(`${sample.canonicalUrl}#article`);
    expect(posting.headline).toBe('Sample post');
    expect(posting.description).toBe('A sample description.');
    expect(posting.datePublished).toBe('2027-01-01T00:00:00+00:00');
    expect(posting.dateModified).toBe('2027-01-01T00:00:00+00:00');
    expect(posting.url).toBe(sample.canonicalUrl);
    expect(posting.mainEntityOfPage).toEqual({ '@type': 'WebPage', '@id': sample.canonicalUrl });
    expect(posting.author).toEqual([
      {
        '@type': 'Organization',
        name: 'Serialbench',
        url: sample.orgUrl,
        sameAs: [sample.orgUrl],
      },
    ]);
    expect(posting.publisher).toEqual({
      '@type': 'Organization',
      name: 'Serialbench',
      url: sample.siteUrl,
      logo: { '@type': 'ImageObject', url: sample.logoUrl },
    });
    expect(posting.image).toBe(sample.logoUrl);
    expect(posting.isPartOf).toEqual({ '@type': 'Blog', '@id': sample.blogUrl });
  });

  it('builds a BreadcrumbList Home → Blog → post', () => {
    const [, breadcrumbs] = blogPostJsonLd(sample);
    expect(breadcrumbs['@context']).toBe('https://schema.org');
    expect(breadcrumbs['@type']).toBe('BreadcrumbList');
    expect(breadcrumbs.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: sample.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: sample.blogUrl },
      { '@type': 'ListItem', position: 3, name: 'Sample post', item: sample.canonicalUrl },
    ]);
  });

  it('defaults the author to the site name when none is given', () => {
    const [posting] = blogPostJsonLd({ ...sample, authors: [] });
    expect(posting.author).toEqual([
      {
        '@type': 'Organization',
        name: 'Serialbench',
        url: sample.orgUrl,
        sameAs: [sample.orgUrl],
      },
    ]);
  });

  it('builds a WebSite node with an @id anchored at the site root', () => {
    const node = websiteJsonLd({
      siteUrl: `${BASE_URL}/`,
      name: 'Serialbench',
      description: 'desc',
    });
    expect(node).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      name: 'Serialbench',
      url: `${BASE_URL}/`,
      description: 'desc',
    });
  });

  it('escapes < so no string value can close the script element', () => {
    const serialized = serializeJsonLd({ headline: '</script><script>alert(1)</script>' });
    expect(serialized).not.toContain('</script>');
    expect(JSON.parse(serialized)).toEqual({ headline: '</script><script>alert(1)</script>' });
  });
});

describe('built blog pages carry article structured data', () => {
  it('emits BlogPosting + BreadcrumbList + WebSite JSON-LD and a canonical link on every post', () => {
    const posts = getDatedPosts();
    expect(posts.length).toBeGreaterThanOrEqual(1);
    if (posts.some((p) => !existsSync(join('dist', 'blog', p.id, 'index.html')))) {
      execFileSync('npm', ['run', 'build'], { stdio: 'inherit' });
    }

    for (const post of posts) {
      const html = readFileSync(join('dist', 'blog', post.id, 'index.html'), 'utf8');
      const head = html.slice(0, html.indexOf('</head>'));
      const canonical = `${BASE_URL}/blog/${post.id}/`;

      const canonicalLink = head.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/);
      expect(canonicalLink?.[1], `canonical link on ${post.id}`).toBe(canonical);

      const blocks = [
        ...html.matchAll(
          /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
        ),
      ].map((m) => JSON.parse(m[1]) as Record<string, unknown>);
      const types = blocks.map((b) => b['@type']);
      expect(types, `JSON-LD types on ${post.id}`).toContain('WebSite');
      expect(types, `JSON-LD types on ${post.id}`).toContain('BlogPosting');
      expect(types, `JSON-LD types on ${post.id}`).toContain('BreadcrumbList');

      const posting = blocks.find((b) => b['@type'] === 'BlogPosting')!;
      expect(posting.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+00:00$/);
      expect((posting.mainEntityOfPage as Record<string, unknown>)['@id']).toBe(canonical);
      expect((posting.publisher as Record<string, unknown>).name).toBe('Serialbench');
      expect(posting.image).toBe(`${BASE_URL}/favicon.svg`);
      expect((posting.author as Record<string, unknown>[])[0].name).toBe('Serialbench');

      const crumbs = blocks.find((b) => b['@type'] === 'BreadcrumbList')!;
      const items = crumbs.itemListElement as Record<string, unknown>[];
      expect(items.map((i) => i.name)).toEqual(['Home', 'Blog', expect.any(String)]);
      expect(items[2].item).toBe(canonical);
    }
  });
});
