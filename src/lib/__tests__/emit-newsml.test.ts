import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { validateOutput } from 'newsmlg2';

const POSTS_DIR = 'src/pages/blog';
const OUT_DIR = 'dist/news-data';
const BASE_URL = 'https://www.serialbench.org';
const DATED_POST_RE = /^(\d{4}-\d{2}-\d{2})-(.+)\.(md|adoc)$/;

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir).sort()) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function getDatedPosts() {
  return readdirSync(POSTS_DIR)
    .filter((name) => DATED_POST_RE.test(name))
    .sort()
    .map((name) => {
      const match = name.match(DATED_POST_RE)!;
      return { name, id: `${match[1]}-${match[2]}` };
    });
}

describe('NewsML-G2 spoke emission', () => {
  it('builds the site and emits a valid, deterministic NewsML-G2 feed', () => {
    if (!existsSync(join('dist', 'blog')) || !existsSync(join(OUT_DIR, 'newsml.xml'))) {
      execFileSync('npm', ['run', 'build'], { stdio: 'inherit' });
    }

    // 1. validateOutput returns []
    expect(validateOutput(OUT_DIR)).toEqual([]);

    // 2. At least one dated post exists, one article package per post, and one <newsItem> per post
    const posts = getDatedPosts();
    expect(posts.length).toBeGreaterThanOrEqual(1);

    const articlesDir = join(OUT_DIR, 'articles');
    const emittedPackages = readdirSync(articlesDir).sort();
    expect(emittedPackages).toEqual(posts.map((p) => p.id));

    for (const post of posts) {
      expect(existsSync(join(articlesDir, post.id, 'newsml.xml'))).toBe(true);
      expect(existsSync(join(articlesDir, post.id, 'body.md'))).toBe(true);
    }

    const feedXml = readFileSync(join(OUT_DIR, 'newsml.xml'), 'utf8');
    const newsItems = feedXml.match(/<newsItem\b/g) ?? [];
    expect(newsItems.length).toBe(posts.length);

    // 3. Every canonical equals https://www.serialbench.org/blog/<date>-<slug>/
    //    (the page's final URL, trailing slash included) and the matching
    //    built page dist/blog/<date>-<slug>/index.html exists
    const canonicals = [...feedXml.matchAll(/<link\s+rel="irel:canonical"\s+href="([^"]+)"/g)].map(
      (m) => m[1],
    );
    const expectedCanonicals = posts.map((p) => `${BASE_URL}/blog/${p.id}/`);
    expect(canonicals.slice().sort()).toEqual(expectedCanonicals.slice().sort());

    for (const post of posts) {
      expect(
        existsSync(join('dist', 'blog', post.id, 'index.html')),
        `missing built page dist/blog/${post.id}/index.html`,
      ).toBe(true);
    }

    // 4. The listing page /blog is built and links every post
    const listingPath = join('dist', 'blog', 'index.html');
    expect(existsSync(listingPath)).toBe(true);
    const listingHtml = readFileSync(listingPath, 'utf8');
    for (const post of posts) {
      expect(listingHtml).toContain(`/blog/${post.id}`);
    }

    // 5. Re-emitting produces byte-identical output
    const beforeFiles = walkFiles(OUT_DIR);
    const beforeBytes = new Map(beforeFiles.map((f) => [f, readFileSync(f)]));

    execFileSync('node', ['scripts/emit-newsml.mjs'], { stdio: 'inherit' });

    const afterFiles = walkFiles(OUT_DIR);
    expect(afterFiles).toEqual(beforeFiles);
    for (const f of afterFiles) {
      expect(
        Buffer.compare(beforeBytes.get(f)!, readFileSync(f)),
        `non-deterministic output in ${f}`,
      ).toBe(0);
    }
  }, 600_000);

  it('excludes internal network-membership posts and features the product launch post', () => {
    if (!existsSync(join('dist', 'blog')) || !existsSync(join(OUT_DIR, 'newsml.xml'))) {
      execFileSync('npm', ['run', 'build'], { stdio: 'inherit' });
    }

    const posts = getDatedPosts();
    expect(posts.some((p) => p.id.includes('newsml-g2-feed'))).toBe(false);
    expect(existsSync(join('dist', 'blog', '2026-12-09-newsml-g2-feed'))).toBe(false);
    expect(existsSync(join(OUT_DIR, 'articles', '2026-12-09-newsml-g2-feed'))).toBe(false);

    const feedXml = readFileSync(join(OUT_DIR, 'newsml.xml'), 'utf8');
    expect(feedXml).not.toContain('newsml-g2-feed');
    expect(feedXml).toContain(
      '<headline>Serialbench: measured serialization performance for Ruby and beyond</headline>',
    );

    const listingHtml = readFileSync(join('dist', 'blog', 'index.html'), 'utf8');
    expect(listingHtml).not.toContain('newsml-g2-feed');
    expect(listingHtml).toContain(
      'Serialbench: measured serialization performance for Ruby and beyond',
    );
    expect(listingHtml).toContain('benchmark suite that measures serialization libraries');
  }, 600_000);
});
