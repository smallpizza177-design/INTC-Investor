import fs from 'node:fs/promises';
import path from 'node:path';

const SITE_URL = 'https://intc-investor.vercel.app';
const CONTENT_DIRS = [
  { dir: 'src/content/articles', changefreq: 'monthly', priority: '0.8' },
  { dir: 'src/content/weekly', changefreq: 'monthly', priority: '0.7' },
];

const STATIC_ROUTES = [
  { loc: '/', changefreq: 'weekly', priority: '1.0' },
  { loc: '/thesis', changefreq: 'monthly', priority: '0.9' },
  { loc: '/foundry', changefreq: 'weekly', priority: '0.9' },
  { loc: '/ai-cpu', changefreq: 'weekly', priority: '0.8' },
  { loc: '/tracker', changefreq: 'weekly', priority: '0.9' },
  { loc: '/quarterly', changefreq: 'monthly', priority: '0.9' },
  { loc: '/about', changefreq: 'monthly', priority: '0.6' },
];

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line
      .slice(idx + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    if (key) data[key] = val;
  }
  return data;
}

function isIsoDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || '');
}

async function collectArticleEntries(rootDir) {
  const entries = [];
  for (const { dir, changefreq, priority } of CONTENT_DIRS) {
    const fullDir = path.join(rootDir, dir);
    let files = [];
    try {
      files = await fs.readdir(fullDir);
    } catch {
      continue;
    }

    for (const file of files.filter((f) => f.endsWith('.md')).sort()) {
      const raw = await fs.readFile(path.join(fullDir, file), 'utf8');
      const fm = parseFrontmatter(raw);
      const slug = fm.slug || file.replace(/\.md$/, '');
      const lastmod = isIsoDate(fm.lastVerified)
        ? fm.lastVerified
        : isIsoDate(fm.date)
          ? fm.date
          : undefined;

      entries.push({
        loc: `/articles/${slug}`,
        lastmod,
        changefreq: slug.includes('milestone-log') ? 'weekly' : changefreq,
        priority,
      });
    }
  }

  return entries.sort((a, b) => (b.lastmod || '').localeCompare(a.lastmod || '') || a.loc.localeCompare(b.loc));
}

function renderUrlNode({ loc, lastmod, changefreq, priority }) {
  const lines = [
    '  <url>',
    `    <loc>${SITE_URL}${loc}</loc>`,
    ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>',
  ];
  return lines.join('\n');
}

async function main() {
  const rootDir = process.cwd();
  const articleEntries = await collectArticleEntries(rootDir);
  const allEntries = [...STATIC_ROUTES, ...articleEntries];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...allEntries.map(renderUrlNode),
    '</urlset>',
    '',
  ].join('\n');

  const outPath = path.join(rootDir, 'public', 'sitemap.xml');
  await fs.writeFile(outPath, xml, 'utf8');
  console.log(`Generated public/sitemap.xml (${allEntries.length} URLs: ${STATIC_ROUTES.length} static, ${articleEntries.length} articles/briefs).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
