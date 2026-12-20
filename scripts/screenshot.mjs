#!/usr/bin/env node
/**
 * 고민노트 미리보기 스크린샷 + 화면 QA.
 *  - 모바일(390×844) · 데스크톱(1280×900) 미리보기 → /workspace/downloads/saju-mag-preview-*.png
 *  - 전 페이지 로드 오류·콘솔 오류·가로 넘침(360~1280) 검사
 *  - 카테고리 필터·검색·셀프 체크·테마 토글 동작 확인
 * 사용: npm run screenshot   (먼저 npm run build)
 */
import { existsSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
import { loadPlaywright } from './pw.mjs';
import { articles } from '../data/articles/index.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DOWNLOADS = '/workspace/downloads';
mkdirSync(DOWNLOADS, { recursive: true });
mkdirSync(join(ROOT, 'preview'), { recursive: true });

const ALL_PAGES = [
  'index.html',
  'articles/love-reunion.html',
  'articles/work-change.html',
  'articles/money-leak.html',
  'articles/move-house.html',
  'articles/people-friend.html',
  'articles/health-burnout.html',
  '404.html',
];

const report = {
  generatedAt: new Date().toISOString(),
  files: [],
  checks: [],
  overflows: [],
  errors: [],
  warnings: [],
};
const ok = (name, detail = '') => {
  report.checks.push({ name, ok: true, detail });
  console.log(`  ✓ ${name}${detail ? ' — ' + detail : ''}`);
};
const bad = (name, detail = '') => {
  report.errors.push({ name, detail });
  console.log(`  ✗ ${name}${detail ? ' — ' + detail : ''}`);
};

async function settle(page) {
  await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));
  await page.waitForTimeout(220);
}

async function main() {
  const { chromium } = loadPlaywright();
  const srv = await startServer({ port: 0 });
  const base = srv.url;
  const browser = await chromium.launch({ args: ['--no-sandbox', '--font-render-hinting=none'] });

  const consoleErrors = [];
  const failedRequests = [];
  const attach = (page, label) => {
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`${label}: ${msg.text()}`);
    });
    page.on('pageerror', (err) => consoleErrors.push(`${label}: pageerror ${err.message}`));
    page.on('requestfailed', (req) => failedRequests.push(`${label}: ${req.url()} ${req.failure()?.errorText || ''}`));
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().endsWith('/404.html')) {
        failedRequests.push(`${label}: HTTP ${res.status()} ${res.url()}`);
      }
    });
  };

  /* ============================ 모바일 390×844 ============================ */
  console.log('\n[1/5] 모바일 390×844 렌더링·스크린샷');
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    locale: 'ko-KR',
    isMobile: true,
    hasTouch: true,
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  });
  const mp = await mobile.newPage();
  attach(mp, 'mobile');

  await mp.goto(`${base}/index.html`, { waitUntil: 'networkidle' });
  await settle(mp);

  // 필수: 모바일 미리보기
  const mobileOut = join(DOWNLOADS, 'saju-mag-preview-mobile.png');
  await mp.screenshot({ path: mobileOut, fullPage: true, animations: 'disabled' });
  report.files.push(mobileOut);
  ok('모바일 전체 페이지 스크린샷', `${mobileOut} (${Math.round(statSync(mobileOut).size / 1024)}KB)`);

  const mobileFold = join(DOWNLOADS, 'saju-mag-preview-mobile-fold.png');
  await mp.screenshot({ path: mobileFold, animations: 'disabled' });
  report.files.push(mobileFold);
  ok('모바일 첫 화면(390×844) 스크린샷', mobileFold);

  // 필터 동작
  const visibleCards = async () => mp.evaluate(() => document.querySelectorAll('.article-card:not([hidden])').length);
  if ((await visibleCards()) === 6) ok('필터 초기 상태: 카드 6개 표시');
  else bad('필터 초기 상태', `카드 ${await visibleCards()}개`);

  await mp.click('[data-filter="work"]');
  await mp.waitForTimeout(120);
  const workVisible = await visibleCards();
  const workCount = await mp.textContent('#filterCount');
  if (workVisible === 1 && /1개/.test(workCount)) ok('카테고리 필터(이직)', `카드 ${workVisible}개 · "${workCount.trim()}"`);
  else bad('카테고리 필터(이직)', `카드 ${workVisible}개 · "${workCount}"`);
  const workHref = await mp.getAttribute('.article-card[data-category="work"] .card-title a', 'href');
  const workPushed = await mp.evaluate(() => location.search);
  if (workHref === 'articles/work-change.html' && workPushed.includes('cat=work')) ok('필터 결과·주소 반영', `${workHref} · ${workPushed}`);
  else bad('필터 결과·주소 반영', `${workHref} · ${workPushed}`);

  await mp.click('[data-filter="all"]');
  await mp.fill('#searchInput', '재회');
  await mp.waitForTimeout(120);
  const searchVisible = await visibleCards();
  if (searchVisible === 1) ok('검색(재회)', `카드 ${searchVisible}개`);
  else bad('검색(재회)', `카드 ${searchVisible}개`);

  await mp.fill('#searchInput', '없는검색어xyz');
  await mp.waitForTimeout(120);
  const emptyShown = await mp.evaluate(() => !document.getElementById('filterEmpty').hidden && document.getElementById('cardGrid').hidden);
  if (emptyShown) ok('검색 결과 없음 상태');
  else bad('검색 결과 없음 상태');

  await mp.click('[data-reset-filter]');
  await mp.waitForTimeout(120);
  if ((await visibleCards()) === 6) ok('필터 초기화');
  else bad('필터 초기화');

  // 글 페이지: 셀프 체크 + 테마 토글 + 진행률
  await mp.goto(`${base}/articles/love-reunion.html`, { waitUntil: 'networkidle' });
  await settle(mp);
  const artMobile = join(DOWNLOADS, 'saju-mag-preview-article-mobile.png');
  await mp.screenshot({ path: artMobile, animations: 'disabled' });
  report.files.push(artMobile);
  ok('모바일 글 첫 화면 스크린샷', artMobile);

  const items = mp.locator('#check-mid [data-check-item]');
  const labels = mp.locator('#check-mid .check-item');
  await labels.nth(0).click();
  await labels.nth(1).click();
  await mp.waitForTimeout(150);
  const cnt2 = (await mp.textContent('#check-mid [data-check-count]')).trim();
  const msg2 = (await mp.textContent('#check-mid [data-check-msg]')).trim();
  const msg0 = await mp.getAttribute('#check-mid', 'data-msg-0');
  if (cnt2 === '2 / 3' && msg2 && msg2 !== msg0) ok('셀프 체크 2문항 선택', `${cnt2} · 문구 바뀜`);
  else bad('셀프 체크 2문항 선택', `${cnt2} · ${msg2}`);
  await labels.nth(2).click();
  await mp.waitForTimeout(150);
  const cnt3 = (await mp.textContent('#check-mid [data-check-count]')).trim();
  if (cnt3 === '3 / 3') ok('셀프 체크 3문항 선택', cnt3);
  else bad('셀프 체크 3문항 선택', cnt3);

  // 체크 카드가 보이게 스크롤해서 캡처 (미리보기 추가)
  await mp.locator('#check-mid').scrollIntoViewIfNeeded();
  await mp.evaluate(() => window.scrollBy(0, -74));
  await mp.waitForTimeout(250);
  const midShot = join(DOWNLOADS, 'saju-mag-preview-article-check-mobile.png');
  await mp.screenshot({ path: midShot, animations: 'disabled' });
  report.files.push(midShot);
  ok('모바일 셀프 체크 선택 상태 스크린샷', midShot);

  await mp.locator('.cta-card--bottom').scrollIntoViewIfNeeded();
  await mp.evaluate(() => window.scrollBy(0, -70));
  await mp.waitForTimeout(250);
  const ctaShot = join(DOWNLOADS, 'saju-mag-preview-article-cta-mobile.png');
  await mp.screenshot({ path: ctaShot, animations: 'disabled' });
  report.files.push(ctaShot);
  ok('모바일 하단 CTA 카드 스크린샷', ctaShot);

  const ctaBottomHref = await mp.getAttribute('.cta-card--bottom .cta-btn', 'href');
  const expected = `https://paljagochi.com/ask?q=love-reunion&utm_source=gomin_note&utm_medium=article&utm_content=love-reunion`;
  if (ctaBottomHref === expected) ok('하단 CTA 링크 규격', ctaBottomHref);
  else bad('하단 CTA 링크 규격', `${ctaBottomHref}`);

  const progress = await mp.evaluate(() => document.querySelector('[data-read-progress]').style.width);
  if (progress && progress !== '0%' && progress !== '0.0%') ok('읽기 진행률 바', progress);
  else bad('읽기 진행률 바', progress);

  // 테마 토글
  await mp.evaluate(() => window.scrollTo(0, 0));
  await mp.click('#themeToggle');
  await mp.waitForTimeout(200);
  const theme = await mp.evaluate(() => document.documentElement.getAttribute('data-theme'));
  if (theme === 'dark') ok('다크 모드 토글');
  else bad('다크 모드 토글', `data-theme=${theme}`);
  const darkShot = join(DOWNLOADS, 'saju-mag-preview-article-mobile-dark.png');
  await mp.screenshot({ path: darkShot, animations: 'disabled' });
  report.files.push(darkShot);
  ok('모바일 다크 모드 스크린샷', darkShot);
  await mp.click('#themeToggle');
  await mp.waitForTimeout(180);

  await mobile.close();

  /* ============================ 데스크톱 1280×900 ============================ */
  console.log('\n[2/5] 데스크톱 1280×900 렌더링·스크린샷');
  const desktop = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    locale: 'ko-KR',
  });
  const dp = await desktop.newPage();
  attach(dp, 'desktop');
  await dp.goto(`${base}/index.html`, { waitUntil: 'networkidle' });
  await settle(dp);

  const desktopOut = join(DOWNLOADS, 'saju-mag-preview-desktop.png');
  await dp.screenshot({ path: desktopOut, fullPage: true, animations: 'disabled' });
  report.files.push(desktopOut);
  ok('데스크톱 전체 페이지 스크린샷', `${desktopOut} (${Math.round(statSync(desktopOut).size / 1024)}KB)`);

  const desktopFold = join(DOWNLOADS, 'saju-mag-preview-desktop-fold.png');
  await dp.screenshot({ path: desktopFold, animations: 'disabled' });
  report.files.push(desktopFold);
  ok('데스크톱 첫 화면(1280×900) 스크린샷', desktopFold);

  // 데스크톱 다크 모드
  await dp.click('#themeToggle');
  await dp.waitForTimeout(200);
  const deskDarkShot = join(DOWNLOADS, 'saju-mag-preview-desktop-dark.png');
  await dp.screenshot({ path: deskDarkShot, animations: 'disabled' });
  report.files.push(deskDarkShot);
  ok('데스크톱 다크 모드 스크린샷', deskDarkShot);
  await dp.click('#themeToggle');

  // 글 페이지 (데스크톱)
  await dp.goto(`${base}/articles/work-change.html`, { waitUntil: 'networkidle' });
  await settle(dp);
  const artDesk = join(DOWNLOADS, 'saju-mag-preview-article-desktop.png');
  await dp.screenshot({ path: artDesk, animations: 'disabled' });
  report.files.push(artDesk);
  ok('데스크톱 글 첫 화면 스크린샷', artDesk);

  // 데스크톱 목차(스크롤해도 고정되는지)
  await dp.evaluate(() => window.scrollTo(0, 1400));
  await dp.waitForTimeout(250);
  const asideTop = await dp.evaluate(() => Math.round(document.querySelector('.article-aside').getBoundingClientRect().top));
  if (asideTop >= 60 && asideTop <= 140) ok('데스크톱 목차 고정(sticky)', `top=${asideTop}px`);
  else bad('데스크톱 목차 고정(sticky)', `top=${asideTop}px`);

  await desktop.close();

  /* ============================ 전 페이지 로드 + 넘침 검사 ============================ */
  console.log('\n[3/5] 전 페이지 로드·가로 넘침 검사 (360·390·430·768·1024·1280)');
  const widths = [360, 390, 430, 768, 1024, 1280];
  for (const w of widths) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: w < 600 ? 800 : 900 },
      locale: 'ko-KR',
      isMobile: w < 600,
      hasTouch: w < 600,
    });
    const p = await ctx.newPage();
    attach(p, `w${w}`);
    for (const rel of ALL_PAGES) {
      const res = await p.goto(`${base}/${rel}`, { waitUntil: 'networkidle' });
      await settle(p);
      if (!res || res.status() !== 200) bad(`HTTP 상태 (${rel} @${w})`, res ? String(res.status()) : 'no response');
      const info = await p.evaluate((vw) => {
        const de = document.documentElement;
        const offenders = [];
        if (de.scrollWidth > vw + 1) {
          const all = document.querySelectorAll('body *');
          for (const el of all) {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.right > vw + 1 || r.left < -1) {
              // 스크롤 컨테이너 안쪽은 원래 잘림/스크롤 가능하므로 제외
              let scroller = false;
              let par = el.parentElement;
              while (par && par !== document.body) {
                const cs = getComputedStyle(par);
                if (/(auto|scroll|hidden)/.test(cs.overflowX)) {
                  scroller = true;
                  break;
                }
                par = par.parentElement;
              }
              if (!scroller) offenders.push(`${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ').slice(0, 2).join('.')} [${Math.round(r.left)}..${Math.round(r.right)}]`);
              if (offenders.length >= 4) break;
            }
          }
        }
        return { scrollWidth: de.scrollWidth, innerWidth: window.innerWidth, offenders };
      }, w);
      if (info.scrollWidth > info.innerWidth + 1) {
        report.overflows.push({ page: rel, width: w, scrollWidth: info.scrollWidth, innerWidth: info.innerWidth, offenders: info.offenders });
        bad(`가로 넘침 (${rel} @${w}px)`, `${info.scrollWidth}px > ${info.innerWidth}px ${info.offenders.join(', ')}`);
      }
    }
    await ctx.close();
  }
  if (!report.overflows.length) ok('가로 넘침 없음', `전 페이지 × ${widths.length}개 폭(360~1280)`);

  /* ============================ 접근성 기본 점검 ============================ */
  console.log('\n[4/5] 접근성·자산 기본 점검');
  const a11yCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', isMobile: true, hasTouch: true });
  const ap = await a11yCtx.newPage();
  attach(ap, 'a11y');
  await ap.goto(`${base}/index.html`, { waitUntil: 'networkidle' });
  await settle(ap);
  const a11y = await ap.evaluate(() => {
    const out = {};
    const imgs = [...document.querySelectorAll('img')];
    out.imgsWithoutAlt = imgs.filter((i) => !i.hasAttribute('alt')).length;
    out.buttonsNoName = [...document.querySelectorAll('button')].filter((b) => !b.textContent.trim() && !b.getAttribute('aria-label')).length;
    out.linksNoName = [...document.querySelectorAll('a')].filter((a) => !a.textContent.trim() && !a.getAttribute('aria-label')).length;
    out.smallTapTargets = [...document.querySelectorAll('a, button')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && (r.height < 28 || r.width < 20);
    }).length;
    out.h1 = document.querySelectorAll('h1').length;
    out.lang = document.documentElement.lang;
    // 이미지 자산 로드 확인 (img 없음 — SVG 인라인)
    out.inlineSvgs = document.querySelectorAll('svg').length;
    return out;
  });
  if (a11y.imgsWithoutAlt === 0 && a11y.buttonsNoName === 0 && a11y.linksNoName === 0 && a11y.h1 === 1) ok('기본 접근성 (alt/버튼·링크 이름/h1)', JSON.stringify(a11y));
  else bad('기본 접근성', JSON.stringify(a11y));
  await a11yCtx.close();

  /* ============================ 콘솔·요청 오류 ============================ */
  console.log('\n[5/5] 콘솔·네트워크 오류 확인');
  if (consoleErrors.length) bad('브라우저 콘솔 오류', consoleErrors.slice(0, 5).join(' | '));
  else ok('브라우저 콘솔 오류 없음');
  if (failedRequests.length) bad('실패한 네트워크 요청', failedRequests.slice(0, 5).join(' | '));
  else ok('실패한 네트워크 요청 없음');

  await browser.close();
  await srv.close();

  report.consoleErrors = consoleErrors;
  report.failedRequests = failedRequests;
  report.summary = {
    ok: report.errors.length === 0,
    checksPassed: report.checks.filter((c) => c.ok).length,
    errors: report.errors.length,
    pagesChecked: ALL_PAGES.length,
    widths,
    articles: articles.map((a) => a.slug),
  };
  writeFileSync(join(ROOT, 'preview/report.json'), JSON.stringify(report, null, 2));

  console.log('\n──────────────────────────────────────────────');
  console.log(`화면 QA 결과: ${report.errors.length === 0 ? '✅ 통과' : '❌ 실패'} · 체크 ${report.summary.checksPassed}건 · 오류 ${report.errors.length}건`);
  console.log(`리포트: ${join(ROOT, 'preview/report.json')}`);
  console.log('스크린샷:');
  for (const f of report.files) console.log('  · ' + f);
  console.log('──────────────────────────────────────────────');
  if (report.errors.length) {
    for (const e of report.errors) console.log(`  ✗ ${e.name} — ${e.detail}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
