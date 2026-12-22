import { cp, mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import MarkdownIt from 'markdown-it';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
import hljs from 'highlight.js';
import matter from 'gray-matter';

const md = new MarkdownIt({
  highlight(code, language) {
    return hljs.getLanguage(language) ? hljs.highlight(code, { language }).value : '';
  }
}).use(texmath, { engine: katex, delimiters: 'dollars', katexOptions: { trust: false } });
const escape = md.utils.escapeHtml;
const posts = [];
for (const name of await readdir('posts')) {
  if (!name.endsWith('.md') || name.startsWith('.')) continue;
  const { data, content } = matter(await readFile('posts/' + name, 'utf8'));
  const { title, category, tags = [], summary } = data;
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : data.date;
  if (![title, date, category, summary].every(value => typeof value === 'string' && value)
      || !/^\d{4}-\d{2}-\d{2}$/.test(date)
      || !Array.isArray(tags) || !tags.every(tag => typeof tag === 'string')) {
    throw new Error('글 메타데이터를 확인해 주세요. ' + name);
  }
  posts.push({ title, date, category, tags, summary, slug: name.slice(0, -3), content });
}
posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
const categories = [...new Set(posts.map(post => post.category))].sort();

function page(title, content, base = './') {
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title><link rel="stylesheet" href="${base}assets/katex/katex.min.css">
<link rel="stylesheet" href="${base}assets/highlight.css"><link rel="stylesheet" href="${base}assets/style.css">
<script defer src="${base}assets/site.js"></script></head>
<body><header class="bar"><nav class="wrap"><a class="brand" href="${base}index.html">JAEU CHO <span> / NOTES</span></a>
<a href="https://bonaparte000.github.io/jaeu-portfolio/">Portfolio</a><a href="${base}admin/">글 관리</a><button id="theme" type="button" aria-label="화면 테마 전환">◐</button></nav></header>
<main class="wrap">${content}</main><footer class="wrap">Jaeu Cho · AI Engineering Notes</footer></body></html>`;
}

function renderTags(tags) {
  return tags.map(tag => `<span class="tag">${escape(tag)}</span>`).join('');
}
function postCard(post) {
  return `<li class="entry" data-category="${escape(post.category)}" data-search="${escape([post.title, post.category, post.summary, ...post.tags, post.content].join(' '))}">
<p class="meta">${escape(post.category)} · <time datetime="${post.date}">${post.date}</time></p>
<h2><a href="posts/${encodeURIComponent(post.slug)}.html">${escape(post.title)}</a></h2>
<p>${escape(post.summary)}</p>${renderTags(post.tags)}</li>`;
}

await mkdir('dist/posts', { recursive: true });
await mkdir('dist/admin', { recursive: true });
const config = await readFile('cms-config.yml', 'utf8');
const cmsConnected = /^  turbo_site_id: [a-f0-9-]{36}$/im.test(config);
await writeFile('dist/admin/config.yml', config);
await writeFile('dist/admin/index.html', cmsConnected
  ? `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>글 관리 · AI Engineering Notes</title></head><body><script src="https://cdn.jsdelivr.net/npm/decap-cms@3.17.0/dist/decap-cms.js"></script></body></html>`
  : page('글 관리 · AI Engineering Notes', '<h1>글 관리</h1><p>GitHub 로그인 연결을 마치면 여기에서 글을 작성하고 사진을 올릴 수 있습니다.</p>', '../'));
const media = await stat('media', { throwIfNoEntry: false });
if (media?.isDirectory()) {
  await cp('media', 'dist/media', { recursive: true });
}
await mkdir('dist/assets', { recursive: true });
await cp('style.css', 'dist/assets/style.css');
await cp('site.js', 'dist/assets/site.js');
await cp('node_modules/katex/dist/katex.min.css', 'dist/assets/katex/katex.min.css');
await cp('node_modules/katex/dist/fonts', 'dist/assets/katex/fonts', { recursive: true });
await cp('node_modules/highlight.js/styles/github-dark.css', 'dist/assets/highlight.css');
await writeFile('dist/index.html', page('AI Engineering Notes · Jaeu Cho', `
<section class="intro"><p class="meta">AI ENGINEERING</p><h1>AI Engineering<br>Notes</h1><p>직접 구현한 코드와 실험 결과를 기록합니다.</p></section>
<section aria-label="글 목록"><div class="filters">
<label>검색<input id="search" type="search" placeholder="제목, 태그, 본문 검색"></label>
<label>카테고리<select id="category"><option value="">전체</option>${categories.map(category => `<option>${escape(category)}</option>`).join('')}</select></label>
</div><p id="empty" role="status" hidden>검색 조건에 맞는 글이 없습니다.</p>
<ul class="entries">${posts.map(postCard).join('')}</ul></section>`));
for (const post of posts) {
  await writeFile(`dist/posts/${post.slug}.html`, page(post.title, `
<article><a class="back" href="../index.html">← 전체 글</a>
<p class="meta">${escape(post.category)} · <time datetime="${post.date}">${post.date}</time></p>
<h1>${escape(post.title)}</h1><p>${escape(post.summary)}</p>
${renderTags(post.tags)}<div class="prose">${md.render(post.content)}</div></article>`, '../'));
}
