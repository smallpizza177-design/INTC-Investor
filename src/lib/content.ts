import type { Article, ArticleCategory, ArticleFrontmatter } from '../types/content';

const articleModules = import.meta.glob('../content/articles/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const weeklyModules = import.meta.glob('../content/weekly/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseFrontmatter(raw: string): {
  data: Record<string, string>;
  lists: Record<string, string[]>;
  content: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, lists: {}, content: raw.trim() };
  }

  const yamlBlock = match[1];
  const content = match[2].trim();
  const data: Record<string, string> = {};
  const lists: Record<string, string[]> = {};
  let currentListKey: string | null = null;

  for (const line of yamlBlock.split(/\r?\n/)) {
    const listItemMatch = line.match(/^\s+-\s+(.*)$/);
    if (listItemMatch && currentListKey) {
      lists[currentListKey].push(stripQuotes(listItemMatch[1]));
      continue;
    }

    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) {
      currentListKey = null;
      continue;
    }

    const key = line.slice(0, colonIdx).trim();
    const rawVal = line.slice(colonIdx + 1).trim();
    if (!key) {
      currentListKey = null;
      continue;
    }

    if (rawVal === '') {
      currentListKey = key;
      lists[key] = lists[key] || [];
      continue;
    }

    currentListKey = null;
    data[key] = stripQuotes(rawVal);
  }

  return { data, lists, content };
}

function toArticle(sourceFile: string, raw: string, isWeekly: boolean): Article {
  const { data, lists, content } = parseFrontmatter(raw);
  const rawCategory = data.category;
  const category: ArticleCategory =
    rawCategory === 'Weekly Summary' || (!rawCategory && isWeekly)
      ? 'Weekly Research Brief'
      : (rawCategory as ArticleCategory) || 'Valuation & Tracker';
  const fallbackSlug = sourceFile.split('/').pop()?.replace(/\.md$/, '') || 'entry';

  const whatChangedList =
    lists.whatChanged && lists.whatChanged.length > 0
      ? lists.whatChanged.filter(Boolean)
      : data.whatChanged
        ? data.whatChanged
            .split(/\s*\|\s*/)
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;

  const frontmatter: ArticleFrontmatter = {
    id: data.id || fallbackSlug,
    slug: data.slug || fallbackSlug,
    category,
    title: data.title || fallbackSlug,
    date: data.date || '2026-12-22',
    lastVerified:
      data.lastVerified && !data.lastVerified.toLowerCase().includes('auto-generated')
        ? data.lastVerified
        : isWeekly
          ? 'Initial Review (Filing Check Pending)'
          : data.date || 'Initial Review',
    tone: data.tone === 'first-person' ? 'first-person' : 'third-person',
    tag: data.tag || (isWeekly ? 'BRIEF' : 'NOTE'),
    summary: data.summary || '',
    keyConclusion: data.keyConclusion || 'TBD',
    keyMetric: data.keyMetric || 'TBD',
    keyRisk: data.keyRisk || 'TBD',
    ...(whatChangedList && whatChangedList.length > 0 ? { whatChanged: whatChangedList } : {}),
    ...(data.sourceUrl ? { sourceUrl: data.sourceUrl } : {}),
  };

  return {
    ...frontmatter,
    body: content,
    isWeekly,
    sourceFile,
  };
}

export const seedArticles: Article[] = Object.entries(articleModules)
  .map(([path, raw]) => toArticle(path, raw, false))
  .sort((a, b) => b.date.localeCompare(a.date));

export const weeklyArticles: Article[] = Object.entries(weeklyModules)
  .map(([path, raw]) => toArticle(path, raw, true))
  .sort((a, b) => b.date.localeCompare(a.date));

export const allArticles: Article[] = [...seedArticles, ...weeklyArticles].sort((a, b) =>
  b.date.localeCompare(a.date),
);

export function getArticleBySlug(slug: string): Article | undefined {
  return allArticles.find((a) => a.slug === slug);
}

export function getArticlesByCategory(category: ArticleCategory): Article[] {
  return allArticles.filter((a) => a.category === category);
}
