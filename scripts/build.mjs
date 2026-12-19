#!/usr/bin/env node
/**
 * 고민노트 정적 사이트 빌더.
 * data/articles/*.mjs 의 글과 data/site.mjs 설정을 읽어
 *   index.html · articles/<slug>.html · sitemap.xml · robots.txt · feed.xml · llms.txt · 404.html
 * 을 만든다. 외부 패키지 없이 Node 20+ 에서 실행된다.
 *
 * 사용: npm run build  (또는 node scripts/build.mjs)
 */
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, paljagochi, categories, categoryByKey } from '../data/site.mjs';
import { articles } from '../data/articles/index.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

/* ------------------------------- helpers ------------------------------- */
const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const stripTags = (html = '') => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const countChars = (html = '') => stripTags(html).replace(/\s/g, '').length;

const formatDateDot = (iso) => iso.replaceAll('-', '. ');
const isoDateTime = (iso) => `${iso}T09:00:00+09:00`;
const rfc822 = (iso) => new Date(`${iso}T09:00:00+09:00`).toUTCString();

const abs = (path) => `${site.origin}${path.startsWith('/') ? path : `/${path}`}`;

function write(relPath, content) {
  const full = join(ROOT, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
  return relPath;
}

import { ICONS, ARROW, ARROW_UP, LOGO_MARK, coverArt, cardCover } from './art.mjs';

/* ------------------------------- <head> ------------------------------- */
function renderHead({ title, description, canonical, ogType = 'website', ogImage, keywords = [], jsonLd, base = '' }) {
  const image = ogImage || abs('/assets/og/default.png');
  const ldScripts = (Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : [])
    .map(
      (ld) =>
        `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
    )
    .join('\n');
  return `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${keywords.length ? `<meta name="keywords" content="${esc(keywords.join(', '))}">` : ''}
  <link rel="canonical" href="${esc(canonical)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="google-site-verification" content="8LezTjgLJE50zZXEq3UnXLIFCmqp2qGHpsBaGXCkC64">
  <meta name="naver-site-verification" content="c85678132896c4e5cf7edc680066eb26f594cc63">
  <meta name="author" content="${esc(site.author)}">
  <meta name="theme-color" content="#14121B">
  <meta name="color-scheme" content="light dark">
  <link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${base}assets/apple-touch-icon.png">
  <link rel="stylesheet" href="${base}src/styles.css">
  <link rel="alternate" type="application/rss+xml" title="${esc(site.name)} RSS" href="${base}feed.xml">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:locale" content="${esc(site.locale)}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(image)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(image)}">
  <script>(function(){try{var t=localStorage.getItem('gomin-theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-RJ2HZSKMZT"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-RJ2HZSKMZT',{allow_google_signals:false});</script>
  ${ldScripts}
</head>`;
}

/* ------------------------------- header / footer ------------------------------- */
function renderHeader({ base = '', current = 'home' }) {
  const home = `${base}index.html`;
  const cats = categories
    .map(
      (c) =>
        `<a class="nav-link" href="${base}index.html?cat=${c.key}#articles">${esc(c.chip)}</a>`,
    )
    .join('');
  return `<a class="skip-link" href="#main">본문으로 건너뛰기</a>
<header class="site-header" data-header>
  <div class="container header-inner">
    <a class="brand" href="${home}" aria-label="${esc(site.name)} 홈">
      ${LOGO_MARK}
      <span class="brand-text"><span class="brand-name">${esc(site.name)}</span><span class="brand-tag">밤 11시 고민 매거진</span></span>
    </a>
    <nav class="site-nav" aria-label="카테고리">
      ${cats}
      ${current === 'article' ? `<a class="nav-link nav-link--home" href="${home}#articles">전체 글</a>` : ''}
    </nav>
    <div class="header-actions">
      <button class="theme-toggle" id="themeToggle" type="button" aria-label="밤 모드로 바꾸기" aria-pressed="false" title="밤/낮 모드 바꾸기">
        <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>
        <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.6 14.8A8.2 8.2 0 0 1 9.2 4.4a8.2 8.2 0 1 0 10.4 10.4Z"/></svg>
      </button>
    </div>
  </div>
</header>`;
}

function renderFooter({ base = '' }) {
  const links = articles
    .map(
      (a) =>
        `<li><a href="${base}articles/${a.slug}.html">${esc(a.title)}</a></li>`,
    )
    .join('');
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-top">
      <div class="footer-brand">
        <a class="brand brand--footer" href="${base}index.html" aria-label="${esc(site.name)} 홈">
          ${LOGO_MARK}
          <span class="brand-text"><span class="brand-name">${esc(site.name)}</span><span class="brand-tag">${esc(site.tagline)}</span></span>
        </a>
        <p class="footer-blurb">${esc(site.description)}</p>
        <p class="footer-by">made with <a href="${site.brandUrl}" target="_blank" rel="noopener">팔자고치</a></p>
      </div>
      <nav class="footer-links" aria-label="고민 노트 목록">
        <p class="footer-title">고민 노트</p>
        <ul>${links}</ul>
      </nav>
    </div>
    <div class="footer-notes">
      <p>${esc(site.disclaimer)}</p>
      <p>${esc(site.healthNote)}</p>
    </div>
    <div class="footer-bottom">
      <p>© 2026 ${esc(site.name)} · ${esc(site.nameEn)}</p>
      <a class="to-top" href="#top">맨 위로 ${ARROW_UP}</a>
    </div>
  </div>
</footer>`;
}

/* ------------------------------- self check ------------------------------- */
function renderCheck(check, key, slug) {
  const items = check.items
    .map(
      (text, i) => `<li>
        <label class="check-item" for="check-${slug}-${key}-${i}">
          <input id="check-${slug}-${key}-${i}" class="check-input" type="checkbox" data-check-item>
          <span class="check-box" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3.2 8.3 3 3 6.6-6.8"/></svg></span>
          <span class="check-text">${esc(text)}</span>
        </label>
      </li>`,
    )
    .join('');
  const msgs = check.messages
    .map((m, i) => ` data-msg-${i}="${esc(m)}"`)
    .join('');
  return `<section class="check-card" id="check-${key}" data-check-card data-check-key="${key}"${msgs} aria-labelledby="check-${slug}-${key}-title">
  <div class="check-head">
    <p class="check-kicker"><span class="live-dot" aria-hidden="true"></span>${esc(check.kicker)}</p>
    <h2 class="check-title" id="check-${slug}-${key}-title">${esc(check.title)}</h2>
    <p class="check-lead">${esc(check.lead)}</p>
  </div>
  <ul class="check-list" role="group" aria-label="${esc(check.title)}">
    ${items}
  </ul>
  <div class="check-result" data-check-result aria-live="polite">
    <div class="check-result-top">
      <span class="check-result-label">나의 체크</span>
      <span class="check-count" data-check-count>0 / 3</span>
    </div>
    <div class="check-meter" aria-hidden="true"><span data-check-meter></span></div>
    <p class="check-msg" data-check-msg>${esc(check.messages[0])}</p>
  </div>
</section>`;
}

/* ------------------------------- CTA ------------------------------- */
function renderCta({ id, slug, variant = 'mid', lead = '' }) {
  const url = paljagochi.askUrl(id, slug);
  return `<aside class="cta-card cta-card--${variant}" data-cta aria-label="팔자고치 무료 판정 보기">
  <div class="cta-orbit" aria-hidden="true"></div>
  <div class="cta-body">
    <p class="cta-kicker"><span class="cta-dot" aria-hidden="true"></span>${esc(site.ctaKicker)}</p>
    <p class="cta-title">${site.ctaTitle}</p>
    ${lead ? `<p class="cta-lead">${esc(lead)}</p>` : ''}
    <a class="cta-btn" href="${esc(url)}" target="_blank" rel="noopener" data-cta-link>
      <span>${esc(site.ctaButton)}</span>${ARROW}
    </a>
    <p class="cta-small">${esc(site.ctaSmall)}</p>
  </div>
</aside>`;
}

/* ------------------------------- TOC ------------------------------- */
function extractHeadings(html) {
  const out = [];
  const re = /<h2\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g;
  let m;
  while ((m = re.exec(html))) out.push({ id: m[1], text: stripTags(m[2]) });
  return out;
}

/* ------------------------------- index ------------------------------- */
function buildIndex() {
  const canonical = `${site.origin}/`;
  const featured = articles.slice(0, 3);
  const rest = articles;

  const pickCards = featured
    .map(
      (a, i) => `<article class="pick-card" data-cat="${a.category}">
        <div class="pick-top">
          <span class="badge" data-cat="${a.category}">${ICONS[a.category]}<span>${esc(a.categoryLabel)}</span></span>
          <span class="pick-rank" aria-hidden="true">0${i + 1}</span>
        </div>
        <h3 class="pick-title"><a href="articles/${a.slug}.html">${esc(a.title)}</a></h3>
        <p class="pick-dek">${esc(a.dek)}</p>
        <div class="pick-foot">
          <span class="meta-item">약 ${a.readMinutes}분</span>
          <a class="pick-cta" href="${esc(paljagochi.askUrl(a.id, a.slug))}" target="_blank" rel="noopener">내 생일로 타이밍 보기 ${ARROW}</a>
        </div>
      </article>`,
    )
    .join('');

  const chips = [{ key: 'all', chip: '전체' }, ...categories]
    .map(
      (c) =>
        `<button class="chip${c.key === 'all' ? ' is-active' : ''}" type="button" data-filter="${c.key}" aria-pressed="${c.key === 'all'}">${esc(c.chip)}</button>`,
    )
    .join('');

  const cards = rest
    .map((a) => {
      const search = [a.title, a.dek, a.categoryLabel, a.keywords.join(' ')].join(' ').toLowerCase();
      return `<article class="article-card" data-cat="${a.category}" data-category="${a.category}" data-search="${esc(search)}">
        <div class="card-top">
          <span class="badge" data-cat="${a.category}">${ICONS[a.category]}<span>${esc(a.categoryLabel)}</span></span>
          <span class="card-time">약 ${a.readMinutes}분</span>
        </div>
        <div class="card-art" data-cat="${a.category}" aria-hidden="true">${cardCover(a)}</div>
        <h3 class="card-title"><a href="articles/${a.slug}.html">${esc(a.title)}</a></h3>
        <p class="card-dek">${esc(a.dek)}</p>
        <div class="card-foot">
          <a class="card-read" href="articles/${a.slug}.html">고민 노트 읽기 ${ARROW}</a>
          <a class="card-cta" href="${esc(paljagochi.askUrl(a.id, a.slug))}" target="_blank" rel="noopener">생일로 확인하기</a>
        </div>
      </article>`;
    })
    .join('');

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${site.origin}/#website`,
      name: site.name,
      alternateName: site.nameEn,
      url: `${site.origin}/`,
      description: site.description,
      inLanguage: 'ko',
      publisher: { '@type': 'Organization', name: site.publisher, url: site.brandUrl },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: '고민노트 인기 고민 아티클',
      itemListElement: rest.map((a, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: abs(`/articles/${a.slug}.html`),
        name: a.title,
      })),
    },
  ];

  const html = `<!doctype html>
<html lang="ko" data-theme="light" id="top">
${renderHead({
  title: `${site.name} — 밤 11시, 연애·이직·돈 타이밍 매거진`,
  description: site.description,
  canonical,
  ogImage: abs('/assets/og/default.png'),
  keywords: ['고민 매거진', '재회 타이밍', '이직 시기', '재물 흐름', '이사 타이밍', '인간관계 정리', '번아웃', '팔자고치'],
  jsonLd,
  base: '',
})}
<body class="page-home">
${renderHeader({ base: '', current: 'home' })}
<main id="main">
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero-stars" aria-hidden="true"></div>
    <div class="container hero-inner">
      <div class="hero-copy">
        <p class="hero-eyebrow"><span class="pulse-dot" aria-hidden="true"></span>고민노트 · 밤 11시 오픈</p>
        <h1 id="hero-title">잠이 안 오는 밤,<br><em>네 고민의 타이밍</em>부터.</h1>
        <p class="hero-sub">재회할까, 이직할까, 이사할까, 정리할까. 20대 초중반의 현실 고민을 매거진처럼 읽고, 내 생일로 타이밍만 딱 짚어보는 곳.</p>
        <div class="hero-actions">
          <a class="btn btn--light" href="#articles">오늘의 고민 노트 보기 ${ARROW}</a>
          <a class="hero-text-link" href="#picks">이번 주 많이 읽는 고민</a>
        </div>
        <p class="hero-note">읽는 데 7분 · 생일만 넣으면 무료로 타이밍 확인</p>
      </div>
      <div class="hero-art" aria-hidden="true">
        <svg viewBox="-12 -22 492 420" role="presentation" focusable="false">
          <defs>
            <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#FFB38A" stop-opacity=".55"/>
              <stop offset="55%" stop-color="#FF8E63" stop-opacity=".16"/>
              <stop offset="100%" stop-color="#FF8E63" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="moonFill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FFF7E8"/>
              <stop offset="55%" stop-color="#F6D7B0"/>
              <stop offset="100%" stop-color="#E8A477"/>
            </linearGradient>
            <mask id="crescentMask">
              <rect width="420" height="420" fill="#fff"/>
              <circle cx="348" cy="128" r="98" fill="#000"/>
            </mask>
          </defs>
          <circle cx="268" cy="182" r="190" fill="url(#moonGlow)"/>
          <ellipse cx="268" cy="190" rx="178" ry="70" fill="none" stroke="#F6F0E4" stroke-opacity=".18" stroke-width="1.4" transform="rotate(-18 268 190)"/>
          <circle cx="268" cy="182" r="104" fill="url(#moonFill)" mask="url(#crescentMask)"/>
          <g fill="#F6F0E4">
            <circle cx="92" cy="86" r="2.4" opacity=".8"/>
            <circle cx="368" cy="300" r="2" opacity=".7"/>
            <circle cx="56" cy="238" r="1.7" opacity=".6"/>
            <circle cx="322" cy="64" r="1.6" opacity=".55"/>
            <circle cx="182" cy="42" r="1.5" opacity=".5"/>
          </g>
          <g transform="rotate(-7 152 288)">
            <rect x="66" y="236" width="204" height="132" rx="20" fill="#FFFDF8"/>
            <rect x="92" y="266" width="64" height="9" rx="4.5" fill="#E8461F"/>
            <rect x="92" y="292" width="150" height="7" rx="3.5" fill="#DED4C4"/>
            <rect x="92" y="310" width="126" height="7" rx="3.5" fill="#DED4C4"/>
            <rect x="92" y="328" width="92" height="7" rx="3.5" fill="#DED4C4"/>
            <circle cx="230" cy="260" r="15" fill="#14121B"/>
            <path d="M236 268a7 7 0 0 1-8.5-9.8 7 7 0 1 0 8.5 9.8Z" fill="#F6F0E4"/>
          </g>
        </svg>
      </div>
    </div>
  </section>

  <section class="picks container" id="picks" aria-labelledby="picks-title">
    <div class="section-head">
      <div>
        <p class="section-kicker">EDITOR'S PICK · 이번 주</p>
        <h2 class="section-title" id="picks-title">많이 읽는 고민 셋</h2>
      </div>
      <p class="section-desc">밤 11시에 가장 많이 꺼내 보는 세 가지 고민부터.</p>
    </div>
    <div class="pick-grid">
      ${pickCards}
    </div>
  </section>

  <section class="articles container" id="articles" aria-labelledby="articles-title">
    <div class="section-head">
      <div>
        <p class="section-kicker">ALL NOTES · 고민 노트</p>
        <h2 class="section-title" id="articles-title">오늘 밤의 고민을 골라요</h2>
      </div>
      <p class="section-desc">카테고리를 누르거나 검색어로 찾아보세요.</p>
    </div>
    <div class="filter-bar">
      <div class="chips" role="group" aria-label="카테고리 필터">
        ${chips}
      </div>
      <label class="search-box" for="searchInput">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.2 4.2"/></svg>
        <input id="searchInput" type="search" placeholder="고민 검색 (예: 재회, 이직)" autocomplete="off" spellcheck="false">
      </label>
    </div>
    <p class="filter-count" id="filterCount" role="status" aria-live="polite">전체 6개의 고민 노트</p>
    <div class="card-grid" id="cardGrid">
      ${cards}
    </div>
    <div class="empty-state" id="filterEmpty" hidden>
      <p class="empty-title">찾는 고민 노트가 없어요.</p>
      <p>검색어를 바꾸거나 <button class="link-btn" type="button" data-reset-filter>전체 고민 보기</button>를 눌러 보세요.</p>
    </div>
    <noscript><p class="fineprint">자바스크립트를 켜면 카테고리 필터와 검색을 쓸 수 있어요. 지금은 모든 글이 보여요.</p></noscript>
  </section>

  <section class="night-quote" aria-label="밤 11시의 한마디">
    <div class="container night-quote-inner">
      <p class="quote-kicker">밤 11시의 한마디</p>
      <blockquote>“고민이 많은 건, 답이 없어서가 아니라<br>아직 이름 붙이지 못해서일 때가 많아요.”</blockquote>
      <p class="quote-by">— <strong>고민노트</strong> 편집부</p>
    </div>
  </section>

  <section class="cta-band container" id="timing" aria-labelledby="cta-band-title">
    <div class="cta-steps">
      <p class="section-kicker section-kicker--light">HOW IT WORKS</p>
      <h2 class="section-title" id="cta-band-title">같은 고민도 생일이 다르면 답이 달라요</h2>
      <p class="section-desc">글에서 내 고민을 찾았다면, 이제 내 생일로 그 고민이 풀리기 좋은 달을 확인해 보세요.</p>
      <ol class="step-list">
        <li><span class="step-num">1</span><div><strong>고민을 고르면</strong><p>글에서 다룬 고민이 상담소 질문으로 자동으로 채워져요.</p></div></li>
        <li><span class="step-num">2</span><div><strong>생년월일만 입력</strong><p>1분이면 충분해요. 시간까지 몰라도 괜찮아요.</p></div></li>
        <li><span class="step-num">3</span><div><strong>타이밍만 딱 짚어 받기</strong><p>앞으로 1년 안의 좋은 달과 조심할 달을 확인해요.</p></div></li>
      </ol>
    </div>
    <div class="cta-band-card">
      ${renderCta({ id: 'love-reunion', slug: 'love-reunion', variant: 'band', lead: '헤어져서 아직 마음이 정리되지 않았다면, 재회 타이밍부터 확인해 보세요.' })}
    </div>
  </section>
</main>
${renderFooter({ base: '' })}
<script src="src/app.js" defer></script>
</body>
</html>
`;
  return { path: 'index.html', html };
}

/* ------------------------------- article ------------------------------- */
function buildArticle(a) {
  const canonical = abs(`/articles/${a.slug}.html`);
  const cat = categoryByKey[a.category];
  const midSplit = a.bodyBefore.includes('<!--MID-->')
    ? a.bodyBefore.split('<!--MID-->')
    : [a.bodyBefore, ''];
  const beforeHtml = midSplit[0];
  const afterMid = [midSplit.slice(1).join('<!--MID-->'), a.bodyAfter].filter(Boolean).join('\n');
  const beforeHeadings = extractHeadings(beforeHtml);
  const afterHeadings = extractHeadings(afterMid);
  const fullBodyText = stripTags(beforeHtml + afterMid + a.checks.mid.items.join(' ') + a.checks.bottom.items.join(' '));
  const wordCount = fullBodyText.split(/\s+/).filter(Boolean).length;

  const tocItems = [
    ...beforeHeadings.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`),
    `<li class="toc-em"><a href="#check-mid">타이밍 셀프 체크 <span aria-hidden="true">✓</span></a></li>`,
    ...afterHeadings.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`),
  ].join('');

  const bodyHtml = `${beforeHtml}
${renderCheck(a.checks.mid, 'mid', a.slug)}
${renderCta({ id: a.id, slug: a.slug, variant: 'mid', lead: a.ctaLead })}
${afterMid}
${renderCheck(a.checks.bottom, 'bottom', a.slug)}
${renderCta({ id: a.id, slug: a.slug, variant: 'bottom', lead: a.ctaLead })}`;

  const related = articles.filter((x) => x.slug !== a.slug).slice(0, 3);
  const relatedHtml = related
    .map(
      (r) => `<article class="related-card" data-cat="${r.category}">
        <span class="badge" data-cat="${r.category}">${ICONS[r.category]}<span>${esc(r.categoryLabel)}</span></span>
        <h3><a href="../articles/${r.slug}.html">${esc(r.title)}</a></h3>
        <p>${esc(r.dek)}</p>
        <span class="related-more">읽어보기 ${ARROW}</span>
      </article>`,
    )
    .join('');

  const tldrHtml = a.tldr.map((t) => `<li>${esc(t)}</li>`).join('');

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${canonical}#article`,
    headline: a.title,
    description: a.description,
    inLanguage: 'ko',
    datePublished: isoDateTime(a.published),
    dateModified: isoDateTime(a.modified),
    articleSection: a.categoryLabel,
    keywords: a.keywords.join(', '),
    wordCount,
    author: { '@type': 'Organization', name: site.author, url: site.brandUrl },
    publisher: {
      '@type': 'Organization',
      name: site.name,
      url: `${site.origin}/`,
      logo: { '@type': 'ImageObject', url: abs('/assets/og/default.png') },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    isPartOf: { '@type': 'WebSite', '@id': `${site.origin}/#website`, name: site.name, url: `${site.origin}/` },
    image: [abs(`/assets/og/${a.slug}.png`)],
    about: [{ '@type': 'Thing', name: a.categoryLabel }, { '@type': 'Thing', name: paljagochi.questions[a.id] }],
    isAccessibleForFree: true,
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: site.name, item: `${site.origin}/` },
      { '@type': 'ListItem', position: 2, name: a.categoryLabel, item: `${site.origin}/?cat=${a.category}` },
      { '@type': 'ListItem', position: 3, name: a.title, item: canonical },
    ],
  };

  const html = `<!doctype html>
<html lang="ko" data-theme="light" id="top">
${renderHead({
  title: `${a.title} | ${site.name}`,
  description: a.description,
  canonical,
  ogType: 'article',
  ogImage: abs(`/assets/og/${a.slug}.png`),
  keywords: a.keywords,
  jsonLd: [articleLd, breadcrumbLd],
  base: '../',
})}
<body class="page-article" data-article="${a.slug}">
<div class="read-progress" aria-hidden="true"><span data-read-progress></span></div>
${renderHeader({ base: '../', current: 'article' })}
<main id="main">
  <div class="container breadcrumb-wrap">
    <nav class="breadcrumb" aria-label="현재 위치">
      <ol>
        <li><a href="../index.html">고민노트</a></li>
        <li><a href="../index.html?cat=${a.category}#articles">${esc(a.categoryLabel)}</a></li>
        <li aria-current="page">${esc(a.title)}</li>
      </ol>
    </nav>
  </div>

  <header class="article-hero" data-cat="${a.category}">
    <div class="article-hero-bg" aria-hidden="true"></div>
    <div class="container article-hero-inner">
      <div class="article-hero-copy">
        <p class="article-eyebrow"><span class="badge badge--onDark" data-cat="${a.category}">${ICONS[a.category]}<span>${esc(a.categoryLabel)}</span></span><span class="eyebrow-en">${esc(a.eyebrow)}</span></p>
        <h1>${esc(a.title)}</h1>
        <p class="article-dek">${esc(a.dek)}</p>
        <div class="article-meta">
          <span class="meta-author"><span class="author-dot" aria-hidden="true"></span>${esc(site.author)}</span>
          <span class="meta-sep" aria-hidden="true">·</span>
          <time datetime="${a.published}">${formatDateDot(a.published)}</time>
          <span class="meta-sep" aria-hidden="true">·</span>
          <span>약 ${a.readMinutes}분</span>
        </div>
      </div>
      <div class="article-hero-art" data-cat="${a.category}" aria-hidden="true">${coverArt(a.category)}</div>
    </div>
  </header>

  <div class="container article-layout">
    <article class="article-main">
      <div class="tldr" aria-labelledby="tldr-title">
        <p class="tldr-label" id="tldr-title">3줄 요약</p>
        <ul>${tldrHtml}</ul>
      </div>

      <details class="toc-mobile">
        <summary>이 글의 목차 <span class="toc-chevron" aria-hidden="true">▾</span></summary>
        <nav aria-label="목차"><ol>${tocItems}</ol></nav>
      </details>

      <div class="article-body" data-article-body data-cat="${a.category}">
${bodyHtml}
      </div>

      <div class="article-disclaimer">
        <p class="disclaimer-title">읽고 나서</p>
        <p>${esc(site.disclaimer)}</p>
        <p>같은 고민이라도 생일이 다르면 답이 달라져요. 이 글이 내 이야기 같다면, 생일로 한 번 확인해 보세요.</p>
      </div>

      <section class="related" aria-labelledby="related-title">
        <div class="section-head section-head--compact">
          <div>
            <p class="section-kicker">NEXT READ · 이어서</p>
            <h2 class="section-title" id="related-title">같이 보면 좋은 고민</h2>
          </div>
        </div>
        <div class="related-grid">
          ${relatedHtml}
        </div>
      </section>
    </article>

    <aside class="article-aside" aria-label="이 글의 목차와 타이밍 확인">
      <nav class="toc-desktop" aria-label="목차">
        <p class="toc-title">이 글의 목차</p>
        <ol>${tocItems}</ol>
      </nav>
      <div class="aside-cta">
        <p class="aside-cta-kicker">타이밍이 궁금하다면</p>
        <p class="aside-cta-text">생일만 넣으면 내 사주 기준으로 타이밍만 딱 짚어줘요.</p>
        <a class="aside-cta-btn" href="${esc(paljagochi.askUrl(a.id, a.slug))}" target="_blank" rel="noopener" data-cta-link>팔자고치 무료 판정 먼저 보기 ${ARROW}</a>
      </div>
    </aside>
  </div>
</main>
${renderFooter({ base: '../' })}
<script src="../src/app.js" defer></script>
</body>
</html>
`;
  return { path: `articles/${a.slug}.html`, html, wordCount };
}

/* ------------------------------- 404 ------------------------------- */
function build404() {
  return `<!doctype html>
<html lang="ko" data-theme="light" id="top">
${renderHead({
  title: `페이지를 찾을 수 없어요 | ${site.name}`,
  description: '찾으시는 고민 노트가 없어요. 주소가 바뀌었거나 아직 쓰지 않은 글이에요. 고민노트 홈에서 오늘의 고민을 다시 골라보세요.',
  canonical: `${site.origin}/404.html`,
  base: '/',
})}
<meta name="robots" content="noindex">
<body class="page-404">
${renderHeader({ base: '/', current: 'article' })}
<main id="main" class="container not-found">
  <p class="section-kicker">404 · LOST NOTE</p>
  <h1>이 고민 노트는<br>어디로 갔을까요</h1>
  <p>주소가 바뀌었거나, 아직 쓰지 않은 글이에요. 고민노트 홈에서 오늘의 고민을 다시 골라보세요.</p>
  <a class="btn btn--dark" href="/index.html">고민노트 홈으로 ${ARROW}</a>
</main>
${renderFooter({ base: '/' })}
</body>
</html>
`;
}

/* ------------------------------- sitemap / robots / feed / llms ------------------------------- */
function buildSitemap() {
  const urls = [
    `<url><loc>${site.origin}/</loc><lastmod>${articles[0].modified}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>`,
    ...articles.map(
      (a) =>
        `<url><loc>${abs(`/articles/${a.slug}.html`)}</loc><lastmod>${a.modified}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`,
    ),
  ].join('\n  ');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${urls}
</urlset>
`;
}

function buildRobots() {
  return `User-agent: *
Allow: /

Sitemap: ${site.origin}/sitemap.xml
`;
}

function buildFeed() {
  const items = articles
    .map(
      (a) => `    <item>
      <title>${esc(a.title)}</title>
      <link>${abs(`/articles/${a.slug}.html`)}</link>
      <guid isPermaLink="true">${abs(`/articles/${a.slug}.html`)}</guid>
      <pubDate>${rfc822(a.published)}</pubDate>
      <category>${esc(a.categoryLabel)}</category>
      <description>${esc(a.description)}</description>
    </item>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(site.name)} — ${esc(site.tagline)}</title>
    <link>${site.origin}/</link>
    <atom:link href="${site.origin}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>${esc(site.description)}</description>
    <language>ko</language>
    <lastBuildDate>${rfc822(articles[0].modified)}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

function buildLlms() {
  const lines = articles
    .map((a) => `- [${a.title}](${abs(`/articles/${a.slug}.html`)}): ${a.description}`)
    .join('\n');
  return `# ${site.name} (${site.nameEn})

> ${site.description}

고민노트는 20대 초중반의 연애·이직·돈·이사·인간관계·번아웃 고민을 다루는 정적 매거진입니다. 각 글에는 3문항 셀프 체크와 팔자고치(${site.brandUrl}) 무료 판정으로 가는 링크가 있습니다.

## 고민 노트
${lines}

## 팔자고치 연결
- 상담소: ${site.brandUrl}/
- 각 글의 CTA는 ${paljagochi.origin}/ask?q=<고민 id>&utm_source=gomin_mag&utm_medium=article&utm_content=<slug> 형식으로 연결됩니다.
`;
}

/* ------------------------------- run ------------------------------- */
function main() {
  // OG 이미지가 없으면 기본값으로 대체하라는 안내만 남긴다 (이미지는 scripts/make-og.mjs가 만든다).
  const ogMissing = ['default', ...articles.map((a) => a.slug)].filter(
    (n) => !existsSync(join(ROOT, 'assets/og', `${n}.png`)),
  );
  if (ogMissing.length) {
    console.warn(`[build] OG 이미지 없음: ${ogMissing.join(', ')} — npm run og 로 먼저 만들어 주세요.`);
  }

  const written = [];
  const index = buildIndex();
  written.push(write(index.path, index.html));

  const stats = [];
  for (const a of articles) {
    const out = buildArticle(a);
    written.push(write(out.path, out.html));
    stats.push({ slug: a.slug, words: out.wordCount, chars: out.html.length });
  }

  written.push(write('404.html', build404()));
  written.push(write('sitemap.xml', buildSitemap()));
  written.push(write('robots.txt', buildRobots()));
  written.push(write('feed.xml', buildFeed()));
  written.push(write('llms.txt', buildLlms()));

  console.log(`[build] wrote ${written.length} files → ${ROOT}`);
  for (const w of written) console.log('  ·', w);
  console.log('[build] article stats:');
  for (const s of stats) console.log(`  · ${s.slug}: ${s.words} words`);
}

main();
