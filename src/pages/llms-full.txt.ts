import { posix } from 'node:path';
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import { getCollection } from 'astro:content';
import { buildLlmsFullDocument, contentSourcePath } from '../lib/llms-full';

export async function GET() {
  const files = import.meta.glob([
    '/src/content/posts/**/*.md',
    '/src/content/projects/**/*.md',
  ], {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>;
  const postImages = import.meta.glob<ImageMetadata>('/content/posts/assets/*.{png,jpg,jpeg,webp}', {
    import: 'default',
  });

  const [impact, photos, posts, projects] = await Promise.all([
    getCollection('impact'),
    getCollection('photos'),
    getCollection('posts'),
    getCollection('projects', ({ data }) => data.status !== 'hidden'),
  ]);
  const publicPaths = new Set([...impact, ...photos, ...posts, ...projects]
    .map(({ collection, id }) => contentSourcePath(collection, id)));

  // Work entries contain background material beyond the published summaries.
  for (const { collection, id, data } of impact) {
    const period = data.period ? ` (${data.period})` : '';
    files[contentSourcePath(collection, id)] = `## ${data.title}${period}\n\n${data.summary}\n`;
  }

  for (const { collection, id, data } of photos) {
    const { src } = await getImage({ src: data.image, width: 1080, quality: 84 });
    files[contentSourcePath(collection, id)] =
      `## ${data.title}\n\n${data.description}\n\n[![${data.alt}](${src})](${data.link})\n`;
  }

  // Markdown paths are relative to the source post, not to /llms-full.txt.
  for (const post of posts) {
    const path = contentSourcePath(post.collection, post.id);
    for (const ref of post.rendered?.metadata?.imagePaths ?? []) {
      if (!ref.startsWith('.')) continue;
      const load = postImages[posix.resolve(posix.dirname(path), ref)];
      if (!load) throw new Error(`Missing image in ${path}: ${ref}`);
      const { src } = await getImage({ src: await load() });
      files[path] = files[path].replaceAll(`](${ref})`, `](${src})`);
    }
  }

  return new Response(buildLlmsFullDocument(files, publicPaths), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
