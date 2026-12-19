#!/usr/bin/env node
/**
 * OpenGraph 이미지(1200×630)와 apple-touch-icon(180×180)을 만든다.
 * 글을 추가하면 이 스크립트를 다시 돌려 assets/og/<slug>.png 를 만들어 주세요.
 * 사용: npm run og
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, categoryByKey } from '../data/site.mjs';
import { articles } from '../data/articles/index.mjs';
import { coverArt, LOGO_MARK } from './art.mjs';
import { loadPlaywright } from './pw.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const FONT_SANS = `"Noto Sans CJK KR", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
const FONT_SERIF = `"Noto Serif CJK KR", "Noto Serif KR", "Nanum Myeongjo", "AppleMyungjo", Georgia, serif`;

const CAT_HEX = {
  love: { cat: '#ff8b9d', soft: 'rgba(255,139,157,.16)' },
  work: { cat: '#8aa8ff', soft: 'rgba(138,168,255,.16)' },
  money: { cat: '#6fdcae', soft: 'rgba(111,220,174,.15)' },
  move: { cat: '#ffb86a', soft: 'rgba(255,184,106,.16)' },
  people: { cat: '#ad9fff', soft: 'rgba(173,159,255,.16)' },
  health: { cat: '#68d8df', soft: 'rgba(104,216,223,.15)' },
};

function ogHtml({ kicker, title, catKey, catLabel, meta }) {
  const c = CAT_HEX[catKey] || { cat: '#ffb38a', soft: 'rgba(255,179,138,.16)' };
  const titleSize = title.length > 34 ? 56 : title.length > 24 ? 62 : 70;
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{width:1200px;height:630px;overflow:hidden}
    body{font-family:${FONT_SANS};background:#14121b;color:#f6f0e4}
    .frame{position:relative;width:1200px;height:630px;padding:64px 72px 58px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;
      background:radial-gradient(900px 700px at 88% 6%, ${c.soft}, transparent 62%), linear-gradient(155deg,#14121b 0%,#191527 55%,#2a1c28 100%);}
    .stars{position:absolute;inset:0;opacity:.8;background-image:
      radial-gradient(2px 2px at 12% 20%, rgba(246,240,228,.7), transparent),
      radial-gradient(1.6px 1.6px at 30% 72%, rgba(246,240,228,.5), transparent),
      radial-gradient(2px 2px at 52% 14%, rgba(246,240,228,.55), transparent),
      radial-gradient(1.6px 1.6px at 70% 82%, rgba(246,240,228,.45), transparent),
      radial-gradient(2px 2px at 90% 30%, rgba(246,240,228,.6), transparent);}
    .top{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between}
    .brand{display:flex;align-items:center;gap:16px}
    .brand svg{width:54px;height:54px}
    .brand-name{font-family:${FONT_SERIF};font-size:32px;font-weight:700;letter-spacing:-.01em;color:#fbf6ec}
    .brand-tag{font-size:17px;color:rgba(246,240,228,.58);margin-top:2px}
    .kicker{display:inline-flex;align-items:center;gap:10px;padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);font-size:19px;font-weight:700;color:${c.cat};letter-spacing:.02em}
    .kicker i{width:9px;height:9px;border-radius:50%;background:${c.cat};display:block}
    .mid{position:relative;z-index:2;display:flex;align-items:center;gap:30px}
    .copy{flex:1;min-width:0}
    .cat-label{font-size:20px;font-weight:800;color:${c.cat};letter-spacing:.05em;margin-bottom:16px}
    h1{font-family:${FONT_SERIF};font-weight:700;font-size:${titleSize}px;line-height:1.3;letter-spacing:-.022em;color:#fbf6ec;word-break:keep-all;text-wrap:balance}
    .art{flex:none;width:268px;height:268px;color:${c.cat};opacity:.95}
    .art svg{width:100%;height:100%}
    .bottom{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;border-top:1px solid rgba(246,240,228,.14);padding-top:22px;font-size:20px;color:rgba(246,240,228,.62)}
    .bottom b{color:#ffb38a;font-weight:700}
  </style></head><body><div class="frame">
    <div class="stars"></div>
    <div class="top">
      <div class="brand">${LOGO_MARK.replace('class="logo-mark"', '').replace('<rect width="40" height="40" rx="12"', '<rect width="40" height="40" rx="11"')}<div><div class="brand-name">${site.name}</div><div class="brand-tag">밤 11시 고민 매거진</div></div></div>
      <div class="kicker"><i></i>${kicker}</div>
    </div>
    <div class="mid">
      <div class="copy">
        ${catLabel ? `<div class="cat-label">${catLabel}</div>` : ''}
        <h1>${title}</h1>
      </div>
      ${catKey ? `<div class="art">${coverArt(catKey)}</div>` : ''}
    </div>
    <div class="bottom"><span>${meta}</span><span><b>팔자고치</b>에서 생일로 타이밍 확인하기</span></div>
  </div></body></html>`;
}

async function main() {
  const { chromium } = loadPlaywright();
  const dir = join(ROOT, 'assets/og');
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

  // 기본 OG (홈)
  await page.setContent(
    ogHtml({
      kicker: '오늘 밤의 고민 노트',
      title: '잠이 안 오는 밤,<br><span style="color:#ffb38a">네 고민의 타이밍</span>부터.',
      catKey: null,
      catLabel: null,
      meta: '연애 · 이직 · 돈 · 이사 · 관계 · 번아웃',
    }),
    { waitUntil: 'load' },
  );
  await page.screenshot({ path: join(dir, 'default.png') });
  console.log('  · assets/og/default.png');

  for (const a of articles) {
    const cat = categoryByKey[a.category];
    await page.setContent(
      ogHtml({
        kicker: cat.label,
        title: a.title,
        catKey: a.category,
        catLabel: `${cat.en} · 약 ${a.readMinutes}분`,
        meta: `${a.published.replaceAll('-', '. ')} · ${site.name}`,
      }),
      { waitUntil: 'load' },
    );
    await page.screenshot({ path: join(dir, `${a.slug}.png`) });
    console.log(`  · assets/og/${a.slug}.png`);
  }

  // apple-touch-icon (180×180)
  const iconPage = await browser.newPage({ viewport: { width: 180, height: 180 }, deviceScaleFactor: 1 });
  await iconPage.setContent(
    `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0}html,body{width:180px;height:180px;overflow:hidden}svg{width:180px;height:180px;display:block}</style></head><body><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#14121B"/><path d="M41 41.5a15 15 0 0 1-18.4-21.3A15 15 0 1 0 41 41.5Z" fill="#F6F0E4"/><circle cx="44" cy="20" r="2.8" fill="#FF6B45"/><path d="M22 44.5h14.5" stroke="#FF6B45" stroke-width="3" stroke-linecap="round"/></svg></body></html>`,
    { waitUntil: 'load' },
  );
  await iconPage.screenshot({ path: join(ROOT, 'assets/apple-touch-icon.png') });
  console.log('  · assets/apple-touch-icon.png');

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
