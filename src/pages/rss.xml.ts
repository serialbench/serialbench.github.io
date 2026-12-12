import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { BASE } from '../config';

interface PostFrontmatter {
  title: string;
  date?: string | Date;
  description?: string;
  draft?: boolean;
}

interface PostModule {
  frontmatter: PostFrontmatter;
  url?: string;
}

const modules = import.meta.glob<PostModule>('./blog/*.md', { eager: true });
const DATED_RE = /\/(\d{4}-\d{2}-\d{2})-[^/]+\.md$/;

export async function GET(context: APIContext) {
  const posts = Object.entries(modules)
    .filter(([path, mod]) => DATED_RE.test(path) && !mod.frontmatter.draft)
    .map(([path, mod]) => {
      const filename = path.split('/').pop() ?? '';
      const slug = filename.replace(/\.md$/, '');
      const pubDate = mod.frontmatter.date
        ? new Date(mod.frontmatter.date)
        : new Date(filename.slice(0, 10));

      return {
        title: mod.frontmatter.title,
        description: mod.frontmatter.description,
        pubDate,
        link: mod.url ?? `${BASE}blog/${slug}/`,
      };
    })
    .sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());

  return rss({
    title: 'Serialbench',
    description:
      'Updates on Serialbench — measured serialization performance for Ruby, Python, and C across XML, JSON, YAML, and TOML.',
    site: context.site ?? import.meta.env.SITE,
    items: posts,
  });
}
