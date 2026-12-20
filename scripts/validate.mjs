#!/usr/bin/env node
/**
 * 고민노트 정적 사이트 검증 스크립트 (외부 패키지 없음).
 *  1) HTML 구조(태그 짝·중복 id·엔티티) 간단 유효성
 *  2) 내부 링크·자산·앵커 대상 파일 존재 확인
 *  3) paljagochi.com/ask CTA 링크가 약속한 UTM 형식과 정확히 맞는지
 *  4) SEO 요소(title·description·canonical·OG·JSON-LD Article)와 sitemap/robots/feed
 *  5) 각 글의 셀프 체크 2개(각 3문항)·CTA 카드·본문 분량
 * 사용: npm run validate
 */
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, paljagochi, categories } from '../data/site.mjs';
import { articles } from '../data/articles/index.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const errors = [];
const warnings = [];
const checks = { passed: 0 };
function pass() {
  checks.passed++;
}
function fail(msg) {
  errors.push(msg);
}
function warn(msg) {
  warnings.push(msg);
}

const VOID = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

const pages = ['index.html', '404.html', ...articles.map((a) => `articles/${a.slug}.html`)];
const htmlCache = new Map();
for (const rel of pages) {
  const full = join(ROOT, rel);
  if (!existsSync(full)) {
    fail(`[missing] 페이지 파일이 없어요: ${rel}`);
    continue;
  }
  htmlCache.set(rel, readFileSync(full, 'utf8'));
}

/* ------------------------------ HTML 유효성 ------------------------------ */
function validateHtml(rel, rawHtml) {
  let html = rawHtml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '<script></script>')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '<style></style>');
  if (!/^<!doctype html>/i.test(rawHtml.trim())) fail(`${rel}: <!doctype html>로 시작하지 않아요.`);

  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  const stack = [];
  const ids = new Map();
  let lastIndex = 0;
  let m;
  let tagCount = 0;

  const checkText = (text) => {
    const textOnly = text.replace(/&(?:[a-zA-Z][a-zA-Z0-9]+|#\d+|#x[0-9a-fA-F]+);/g, '');
    if (/&/.test(textOnly)) {
      const snippet = text.slice(Math.max(0, text.indexOf('&') - 20), text.indexOf('&') + 25).replace(/\s+/g, ' ');
      fail(`${rel}: 이스케이프되지 않은 & 가 있어요 → "${snippet}"`);
    }
  };

  while ((m = tagRe.exec(html))) {
    checkText(html.slice(lastIndex, m.index));
    lastIndex = tagRe.lastIndex;
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    let attrs = m[3] || '';
    const selfClosing = /\/\s*$/.test(attrs);
    attrs = attrs.replace(/\/\s*$/, '');
    tagCount++;

    // 속성 중복 검사
    const attrNames = new Set();
    const attrRe = /([^\s=\/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let am;
    while ((am = attrRe.exec(attrs))) {
      const name = am[1].toLowerCase();
      if (attrNames.has(name)) warn(`${rel}: <${tag}> 속성 ${name} 중복`);
      attrNames.add(name);
      if (name === 'id') {
        const val = am[2] ?? am[3] ?? am[4] ?? '';
        if (!val) fail(`${rel}: 빈 id 속성`);
        else if (ids.has(val)) fail(`${rel}: id "${val}" 중복`);
        else ids.set(val, true);
      }
    }

    if (closing) {
      if (VOID.has(tag)) {
        fail(`${rel}: 닫히면 안 되는 태그 </${tag}>`);
        continue;
      }
      if (!stack.length) {
        fail(`${rel}: 짝 없는 닫기 태그 </${tag}>`);
      } else if (stack[stack.length - 1].tag !== tag) {
        fail(`${rel}: 태그 짝이 안 맞아요 — <${stack[stack.length - 1].tag}> 안에서 </${tag}> (line ${stack[stack.length - 1].line})`);
        // 복구: 스택에 tag가 있으면 그 위까지 pop
        const idx = stack.map((s) => s.tag).lastIndexOf(tag);
        if (idx >= 0) stack.length = idx;
      } else {
        stack.pop();
      }
    } else if (!VOID.has(tag) && !selfClosing) {
      stack.push({ tag, line: html.slice(0, m.index).split('\n').length });
    }
  }
  checkText(html.slice(lastIndex));
  if (stack.length) {
    fail(`${rel}: 닫히지 않은 태그 ${stack.map((s) => `<${s.tag}>`).join(', ')}`);
  }
  if (!/<html\b[^>]*lang="ko"/.test(rawHtml)) fail(`${rel}: <html lang="ko">가 없어요.`);
  if (!/<meta charset="utf-8">/i.test(rawHtml)) fail(`${rel}: <meta charset="utf-8">가 없어요.`);
  if (!/<meta name="viewport"/.test(rawHtml)) fail(`${rel}: viewport 메타가 없어요.`);
  if (!/<main\b/.test(rawHtml)) fail(`${rel}: <main> 랜드마크가 없어요.`);
  if (!/<h1\b/.test(rawHtml)) fail(`${rel}: <h1>이 없어요.`);
  pass();
  return ids;
}

/* ------------------------------ helpers ------------------------------ */
function attrOf(tagStr, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'i');
  const m = tagStr.match(re);
  return m ? m[1] : null;
}
function getAnchors(html) {
  const out = [];
  const re = /<a\b[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const href = attrOf(m[0], 'href');
    if (href !== null) out.push({ href, target: attrOf(m[0], 'target'), rel: attrOf(m[0], 'rel'), html: m[0] });
  }
  return out;
}
function getMeta(html, key, isProperty = false) {
  const re = new RegExp(`<meta\\s+(?:[^>]*?)(?:${isProperty ? 'property' : 'name'})="${key}"[^>]*>`, 'i');
  const m = html.match(re);
  return m ? attrOf(m[0], 'content') : null;
}
function getLinkRel(html, relName) {
  const re = /<link\b[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const rel = attrOf(m[0], 'rel');
    if (rel && rel.split(/\s+/).includes(relName)) return attrOf(m[0], 'href');
  }
  return null;
}
function decodeHtmlEntities(s = '') {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}
const stripTags = (s = '') => decodeHtmlEntities(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

const expectedCta = (id, slug) => paljagochi.askUrl(id, slug);
const allowedQids = new Set(articles.map((a) => a.id));
const slugById = Object.fromEntries(articles.map((a) => [a.id, a.slug]));
const slugSet = new Set(articles.map((a) => a.slug));

/* ------------------------------ 페이지별 검사 ------------------------------ */
const pageIds = {};
for (const [rel, html] of htmlCache) {
  pageIds[rel] = validateHtml(rel, html);
}

const canonicals = new Map();
for (const [rel, html] of htmlCache) {
  const isIndex = rel === 'index.html';
  const isArticle = rel.startsWith('articles/');
  const is404 = rel === '404.html';
  const base = isArticle ? '../' : '';
  const pageDir = dirname(rel);

  // 제목·설명·canonical
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) fail(`${rel}: <title>이 비어 있어요.`);
  const desc = getMeta(html, 'description');
  if (!desc || desc.length < 50 || desc.length > 160) fail(`${rel}: meta description 길이가 50~160자가 아니에요 (${desc ? desc.length : 0}자).`);
  const canonical = getLinkRel(html, 'canonical');
  if (!canonical || !canonical.startsWith(`${site.origin}/`)) fail(`${rel}: canonical이 ${site.origin}으로 시작하지 않아요 → ${canonical}`);
  if (canonical) {
    if (canonicals.has(canonical)) fail(`${rel}: canonical 중복 (${canonical})`);
    canonicals.set(canonical, rel);
  }
  const ogUrl = getMeta(html, 'og:url', true);
  if (ogUrl !== canonical) fail(`${rel}: og:url(${ogUrl})이 canonical(${canonical})과 달라요.`);
  const ogTitle = getMeta(html, 'og:title', true);
  const ogDesc = getMeta(html, 'og:description', true);
  const ogImage = getMeta(html, 'og:image', true);
  const ogType = getMeta(html, 'og:type', true);
  for (const [k, v] of Object.entries({ 'og:title': ogTitle, 'og:description': ogDesc, 'og:image': ogImage, 'og:type': ogType })) {
    if (!v) fail(`${rel}: ${k} 메타가 없어요.`);
  }
  if (getMeta(html, 'twitter:card') !== 'summary_large_image') fail(`${rel}: twitter:card 메타가 없어요.`);
  if (ogImage) {
    if (!ogImage.startsWith(site.origin)) fail(`${rel}: og:image가 절대 주소가 아니에요 → ${ogImage}`);
    else {
      const p = join(ROOT, ogImage.slice(site.origin.length));
      if (!existsSync(p) || statSync(p).size < 5000) fail(`${rel}: og:image 파일이 없거나 너무 작아요 → ${ogImage}`);
    }
  }

  // JSON-LD
  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const lds = [];
  for (const block of ldBlocks) {
    try {
      lds.push(JSON.parse(block));
    } catch (e) {
      fail(`${rel}: JSON-LD 파싱 실패 — ${e.message}`);
    }
  }
  const ldTypes = lds.map((x) => x['@type']);

  if (isArticle) {
    const a = articles.find((x) => rel === `articles/${x.slug}.html`);
    const articleLd = lds.find((x) => x['@type'] === 'Article');
    if (!articleLd) fail(`${rel}: Article JSON-LD가 없어요.`);
    else {
      for (const key of ['headline', 'description', 'datePublished', 'dateModified', 'author', 'publisher', 'mainEntityOfPage', 'image', 'inLanguage', 'articleSection']) {
        if (!articleLd[key]) fail(`${rel}: Article JSON-LD에 ${key}가 없어요.`);
      }
      if (articleLd.headline !== a.title) fail(`${rel}: JSON-LD headline이 글 제목과 달라요.`);
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+09:00$/.test(articleLd.datePublished || '')) fail(`${rel}: datePublished 형식이 이상해요.`);
      if (!articleLd.author?.['@type'] || !articleLd.publisher?.['@type']) fail(`${rel}: Article author/publisher @type 누락`);
      if (!Array.isArray(articleLd.image) || !articleLd.image.length) fail(`${rel}: Article image 누락`);
      if (typeof articleLd.wordCount !== 'number' || articleLd.wordCount < 400) fail(`${rel}: wordCount가 너무 작아요(${articleLd.wordCount}).`);
    }
    if (!lds.find((x) => x['@type'] === 'BreadcrumbList')) fail(`${rel}: BreadcrumbList JSON-LD가 없어요.`);
    if (ogType !== 'article') fail(`${rel}: og:type이 article이 아니에요.`);
    if (!/<meta property="article:published_time"/.test(html) && false) {
      /* article:published_time은 필수 아님 */
    }
    // h1 정확히 1개
    const h1s = html.match(/<h1\b/g) || [];
    if (h1s.length !== 1) fail(`${rel}: <h1>이 ${h1s.length}개예요.`);
    // 본문 분량
    const bodyMatch = html.match(/<div class="article-body"[^>]*>([\s\S]*?)<\/div>\s*<div class="article-disclaimer">/);
    if (!bodyMatch) fail(`${rel}: article-body 블록을 찾지 못했어요.`);
    else {
      const bodyText = stripTags(bodyMatch[1]).replace(/\s+/g, '');
      if (bodyText.length < 1500) fail(`${rel}: 본문이 너무 짧아요(${bodyText.length}자).`);
    }
    // 3줄 요약
    if (!/class="tldr"/.test(html)) fail(`${rel}: 3줄 요약(.tldr)이 없어요.`);
  }

  if (isIndex) {
    if (!ldTypes.includes('WebSite')) fail(`${rel}: WebSite JSON-LD가 없어요.`);
    const list = lds.find((x) => x['@type'] === 'ItemList');
    if (!list || !Array.isArray(list.itemListElement) || list.itemListElement.length !== 14) fail(`${rel}: ItemList(14개) JSON-LD가 없어요.`);
    else {
      for (const it of list.itemListElement) {
        const p = it.url ? join(ROOT, it.url.slice(site.origin.length)) : '';
        if (!it.url || !(existsSync(p) || existsSync(`${p}.html`))) fail(`${rel}: ItemList 항목 URL이 존재하지 않아요 → ${it.url}`);
      }
    }
    if (!/<section[^>]*id="articles"/.test(html)) fail(`${rel}: 아티클 목록 섹션이 없어요.`);
    const filterButtons = [...html.matchAll(/data-filter="([^"]+)"/g)].map((m) => m[1]);
    const need = ['all', ...categories.map((c) => c.key)];
    for (const k of need) if (!filterButtons.includes(k)) fail(`${rel}: 카테고리 필터 버튼 ${k} 없음`);
    const cards = html.match(/class="article-card"/g) || [];
    if (cards.length !== 14) fail(`${rel}: article-card가 14개가 아니에요(${cards.length}).`);
    const picks = html.match(/class="pick-card"/g) || [];
    if (picks.length !== 3) fail(`${rel}: pick-card가 3개가 아니에요(${picks.length}).`);
    if (!/id="searchInput"/.test(html)) fail(`${rel}: 검색 입력이 없어요.`);
  }

  if (is404 && !/<meta name="robots" content="noindex">/.test(html)) fail(`${rel}: 404에 noindex가 없어요.`);

  // 내부 링크·자산
  const anchors = getAnchors(html);
  const isExternal = (href) => /^(?:https?:)?\/\//i.test(href) || /^(?:mailto|tel):/i.test(href);
  for (const a of anchors) {
    const href = decodeHtmlEntities(a.href);
    if (href.startsWith('#')) {
      const id = href.slice(1);
      if (id && !pageIds[rel]?.has(id)) fail(`${rel}: 같은 페이지 앵커 #${id} 대상이 없어요.`);
      continue;
    }
    if (isExternal(href)) continue;
    const [pathPart, hashPart] = href.split('#');
    const cleanPath = pathPart.split('?')[0];
    if (!cleanPath) continue;
    const target = cleanPath.startsWith('/')
      ? join(ROOT, cleanPath)
      : resolve(ROOT, pageDir, cleanPath);
    if (!target.startsWith(ROOT)) {
      fail(`${rel}: 루트 밖을 가리키는 링크 → ${href}`);
      continue;
    }
    // Cloudflare Pages 클린 URL: 확장자 없는 주소는 같은 이름의 .html 파일로 이어진다
    let targetFile = target;
    if (!existsSync(targetFile) && existsSync(`${targetFile}.html`)) targetFile = `${targetFile}.html`;
    if (!existsSync(targetFile)) {
      fail(`${rel}: 깨진 내부 링크 → ${href}`);
      continue;
    }
    if (hashPart && htmlCache.has(relative(ROOT, targetFile))) {
      const targetRel = relative(ROOT, targetFile);
      if (!pageIds[targetRel]?.has(hashPart)) fail(`${rel}: 링크 ${href} 의 앵커 #${hashPart} 대상이 없어요.`);
    }
  }

  // 자산 (css/js/img/link/script)
  const assetRefs = [];
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const relAttr = (attrOf(m[0], 'rel') || '').toLowerCase();
    if (relAttr.includes('stylesheet') || relAttr.includes('icon') || relAttr.includes('apple-touch-icon') || relAttr.includes('alternate')) {
      const href = attrOf(m[0], 'href');
      if (href && !/^https?:/i.test(href)) assetRefs.push(href);
    }
  }
  for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gi)) { if (!/^https?:/i.test(m[1])) assetRefs.push(m[1]); }
  for (const m of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi)) assetRefs.push(m[1]);
  for (const ref of assetRefs) {
    const clean = ref.split('?')[0];
    const target = clean.startsWith('/') ? join(ROOT, clean) : resolve(ROOT, pageDir, clean);
    if (!existsSync(target)) fail(`${rel}: 자산 파일이 없어요 → ${ref}`);
  }

  // 팔자고치 / CTA 링크
  const paljaLinks = anchors.filter((a) => decodeHtmlEntities(a.href).includes('paljagochi.com'));
  let ctaCount = 0;
  for (const a of paljaLinks) {
    const href = decodeHtmlEntities(a.href);
    if (href === `${paljagochi.origin}/` || href === paljagochi.origin) {
      // 브랜드 링크(풋터)는 허용 (CTA 아님)
      continue;
    }
    let u;
    try {
      u = new URL(href);
    } catch {
      fail(`${rel}: URL 파싱 실패 → ${href}`);
      continue;
    }
    if (u.origin === paljagochi.origin && u.pathname === '/') continue; // 브랜드 링크
    if (u.origin !== paljagochi.origin || u.pathname !== '/ask') {
      fail(`${rel}: 허용되지 않은 paljagochi 링크 → ${href}`);
      continue;
    }
    ctaCount++;
    const q = u.searchParams.get('q');
    const us = u.searchParams.get('utm_source');
    const um = u.searchParams.get('utm_medium');
    const uc = u.searchParams.get('utm_content');
    if (!q || !allowedQids.has(q)) fail(`${rel}: CTA의 q 값이 승인된 14개 고민이 아니에요 → ${href}`);
    if (us !== 'gomin_note') fail(`${rel}: utm_source가 gomin_note가 아니에요 → ${href}`);
    if (um !== 'article') fail(`${rel}: utm_medium이 article이 아니에요 → ${href}`);
    if (!uc || !slugSet.has(uc)) fail(`${rel}: utm_content가 글 slug가 아니에요 → ${href}`);
    if (q && uc && slugById[q] !== uc) fail(`${rel}: q(${q})와 utm_content(${uc})가 1:1로 맞지 않아요.`);
    if (u.searchParams.has('utm_campaign') || u.searchParams.has('ref')) warn(`${rel}: CTA에 불필요한 쿼리 파라미터 → ${href}`);
    if (a.target && a.target !== '_blank') fail(`${rel}: CTA target이 _blank가 아니에요 → ${href}`);
    if (a.target === '_blank' && (!a.rel || !a.rel.includes('noopener'))) fail(`${rel}: target=_blank CTA에 rel=noopener가 없어요 → ${href}`);
    // 파라미터 순서·정확한 문자열까지 확인
    if (isArticle) {
      const art = articles.find((x) => rel === `articles/${x.slug}.html`);
      const exact = expectedCta(art.id, art.slug);
      if (q === art.id && href !== exact) fail(`${rel}: CTA 링크 문자열이 규격과 달라요 → ${href}`);
    }
  }

  if (isArticle) {
    const a = articles.find((x) => rel === `articles/${x.slug}.html`);
    const exact = expectedCta(a.id, a.slug);
    // mid / bottom CTA 카드 안 링크
    for (const variant of ['mid', 'bottom']) {
      const re = new RegExp(`<aside class="cta-card cta-card--${variant}"[\\s\\S]*?<\\/aside>`);
      const box = html.match(re);
      if (!box) {
        fail(`${rel}: CTA 카드(${variant})가 없어요.`);
        continue;
      }
      const link = getAnchors(box[0])[0];
      if (!link) fail(`${rel}: CTA 카드(${variant})에 링크가 없어요.`);
      else if (decodeHtmlEntities(link.href) !== exact) fail(`${rel}: CTA 카드(${variant}) 링크가 규격과 달라요 → ${decodeHtmlEntities(link.href)}`);
      if (!box[0].includes('생일만 넣으면 내 사주 기준으로 타이밍만 딱 짚어줘요')) fail(`${rel}: CTA 카드(${variant})에 약속한 문구가 없어요.`);
      if (!box[0].includes('팔자고치 무료 판정 먼저 보기')) fail(`${rel}: CTA 카드(${variant}) 버튼 문구가 없어요.`);
    }
    // 셀프 체크 2개 × 3문항
    const checkBlocks = [...html.matchAll(/<section class="check-card"[\s\S]*?<\/section>/g)].map((m) => m[0]);
    if (checkBlocks.length !== 2) fail(`${rel}: 셀프 체크 카드가 2개가 아니에요(${checkBlocks.length}).`);
    for (let i = 0; i < checkBlocks.length; i++) {
      const cb = checkBlocks[i];
      const boxes = cb.match(/type="checkbox"/g) || [];
      if (boxes.length !== 3) fail(`${rel}: 체크 카드 #${i + 1}의 체크박스가 3개가 아니에요(${boxes.length}).`);
      for (let n = 0; n < 4; n++) {
        if (!cb.includes(`data-msg-${n}=`)) fail(`${rel}: 체크 카드 #${i + 1}에 결과 문구 data-msg-${n}가 없어요.`);
      }
      if (!/aria-live="polite"/.test(cb)) fail(`${rel}: 체크 카드 #${i + 1}에 aria-live가 없어요.`);
    }
    // CTA 링크 개수 (mid 카드 + bottom 카드 + aside)
    if (ctaCount < 3) fail(`${rel}: CTA 링크가 너무 적어요(${ctaCount}).`);
    // 내부 링크에 관련 글 3개
    const related = html.match(/class="related-card"/g) || [];
    if (related.length !== 3) fail(`${rel}: 관련 글 카드가 3개가 아니에요(${related.length}).`);
    // 발행일 표시
    if (!new RegExp(`datetime="${a.published}"`).test(html)) fail(`${rel}: <time datetime="${a.published}">가 없어요.`);
  }

  if (isIndex) {
    if (ctaCount < 6) fail(`${rel}: 홈 CTA 링크가 너무 적어요(${ctaCount}).`);
    if (!html.includes('생일만 넣으면 내 사주 기준으로 타이밍만 딱 짚어줘요')) fail(`${rel}: 홈 CTA 약속 문구가 없어요.`);
    if (!html.includes('팔자고치 무료 판정 먼저 보기')) fail(`${rel}: 홈 CTA 버튼 문구가 없어요.`);
  }

  // 금지된 자리표시자·미완성 흔적 (스크립트 안 코드는 제외)
  const visibleHtml = html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');
  for (const bad of ['TODO', 'lorem ipsum', '{{', '}}']) {
    if (visibleHtml.toLowerCase().includes(bad.toLowerCase())) fail(`${rel}: 미완성 자리표시자 "${bad}"가 있어요.`);
  }
  if (/undefined/.test(visibleHtml)) fail(`${rel}: "undefined" 문자열이 본문에 보여요.`);

  // 필수 CTA URL 패턴이 문서에 하나 이상 있는지 (href 안의 &amp; 는 & 로 되돌려 확인)
  if (!is404 && !/https:\/\/paljagochi\.com\/ask\?q=[a-z-]+&utm_source=gomin_note&utm_medium=article&utm_content=[a-z-]+/.test(html.replace(/&amp;/g, '&'))) {
    fail(`${rel}: 규격 CTA URL이 문서에 없어요.`);
  }
}

/* ------------------------------ 데이터·목록 정합성 ------------------------------ */
if (articles.length !== 14) fail(`글이 14개가 아니에요(${articles.length}).`);
const requiredIds = ['love-reunion', 'work-change', 'money-leak', 'move-house', 'people-friend', 'health-burnout', 'love-confess', 'work-quit', 'health-sleep', 'people-family', 'love-new', 'money-side', 'people-club', 'health-gym'];
for (const id of requiredIds) {
  if (!articles.find((a) => a.id === id)) fail(`승인된 고민 id 누락: ${id}`);
}
const titles = new Set();
const descs = new Set();
for (const a of articles) {
  if (a.id !== a.slug) fail(`id와 slug가 달라요: ${a.id} / ${a.slug}`);
  if (titles.has(a.title)) fail(`제목 중복: ${a.title}`);
  titles.add(a.title);
  if (descs.has(a.description)) fail(`설명 중복: ${a.slug}`);
  descs.add(a.description);
  if (!paljagochi.questions[a.id]) fail(`paljagochi 질문 매핑 누락: ${a.id}`);
  if (!(htmlCache.get(`articles/${a.slug}.html`) || '').replace(/&amp;/g, '&').includes(paljagochi.askUrl(a.id, a.slug))) {
    fail(`${a.slug}: 규격 CTA URL이 없어요 → ${paljagochi.askUrl(a.id, a.slug)}`);
  }
}

/* ------------------------------ sitemap / robots / feed / llms ------------------------------ */
const sitemapPath = join(ROOT, 'sitemap.xml');
if (!existsSync(sitemapPath)) fail('sitemap.xml이 없어요.');
else {
  const sm = readFileSync(sitemapPath, 'utf8');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const expected = [`${site.origin}/`, ...articles.map((a) => `${site.origin}/articles/${a.slug}`)];
  if (locs.length !== 15) fail(`sitemap URL 개수가 15개가 아니에요(${locs.length}).`);
  for (const loc of expected) if (!locs.includes(loc)) fail(`sitemap에 빠진 URL: ${loc}`);
  for (const loc of locs) if (!expected.includes(loc)) fail(`sitemap에 불필요한 URL: ${loc}`);
  if ((sm.match(/<url>/g) || []).length !== locs.length) fail('sitemap <url> 개수가 <loc> 개수와 달라요.');
  if (!/<\?xml version="1\.0" encoding="UTF-8"\?>/.test(sm)) fail('sitemap XML 선언 누락');
  if (!/<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(sm)) fail('sitemap urlset 네임스페이스 누락');
}
const robotsPath = join(ROOT, 'robots.txt');
if (!existsSync(robotsPath)) fail('robots.txt가 없어요.');
else {
  const rb = readFileSync(robotsPath, 'utf8');
  if (!rb.includes(`Sitemap: ${site.origin}/sitemap.xml`)) fail('robots.txt에 Sitemap 주소가 없어요.');
  if (!/User-agent:\s*\*/i.test(rb)) fail('robots.txt에 User-agent가 없어요.');
}
const feedPath = join(ROOT, 'feed.xml');
if (!existsSync(feedPath)) fail('feed.xml이 없어요.');
else {
  const fd = readFileSync(feedPath, 'utf8');
  const items = fd.match(/<item>/g) || [];
  if (items.length !== 14) fail(`feed.xml item 개수가 14개가 아니에요(${items.length}).`);
  for (const a of articles) if (!fd.includes(`${site.origin}/articles/${a.slug}`)) fail(`feed.xml에 ${a.slug} 누락`);
}
const llmsPath = join(ROOT, 'llms.txt');
if (!existsSync(llmsPath)) warn('llms.txt가 없어요.');
else {
  const ll = readFileSync(llmsPath, 'utf8');
  for (const a of articles) if (!ll.includes(`${site.origin}/articles/${a.slug}`)) fail(`llms.txt에 ${a.slug} 누락`);
}

/* ------------------------------ 결과 ------------------------------ */
const totalChecks = checks.passed + errors.length;
console.log('──────────────────────────────────────────────');
console.log(`고민노트 검증 결과: ${errors.length === 0 ? '✅ 통과' : '❌ 실패'}`);
console.log(`  페이지 ${htmlCache.size}개 · HTML 검증 ${checks.passed}건 · 오류 ${errors.length}건 · 경고 ${warnings.length}건`);
console.log(`  사이트 주소: ${site.origin}`);
console.log(`  글 ${articles.length}편: ${articles.map((a) => a.slug).join(', ')}`);
console.log('──────────────────────────────────────────────');
if (warnings.length) {
  console.log('경고:');
  for (const w of warnings) console.log('  ! ' + w);
}
if (errors.length) {
  console.log('오류:');
  for (const e of errors) console.log('  ✗ ' + e);
  process.exit(1);
}
console.log('모든 검사를 통과했어요: 내부 링크·자산·CTA UTM·구조화 데이터·sitemap·robots·feed·셀프 체크.');
