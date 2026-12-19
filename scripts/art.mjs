/** 카테고리 아이콘 · 화살표 · 로고 · 커버 일러스트 (빌드와 OG 이미지가 함께 쓴다) */
/* ------------------------------- icons ------------------------------- */
export const ICONS = {
  love: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.3s-7.2-4.4-7.2-9.6A4 4 0 0 1 12 8a4 4 0 0 1 7.2 2.7c0 5.2-7.2 9.6-7.2 9.6Z"/></svg>`,
  work: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16"/><path d="M6 19v-5h4v5"/><path d="M10 19V9.5h4V19"/><path d="M14 19V5h4v14"/></svg>`,
  money: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M8.8 8.2 12 12.2l3.2-4"/><path d="M8.6 12.6h6.8M8.6 15.3h6.8M12 12.2v5.2"/></svg>`,
  move: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10.2V19h11v-8.8"/><path d="M10 19v-4.5h4V19"/></svg>`,
  people: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.5-3 2.6-4.7 5.5-4.7s5 1.7 5.5 4.7"/><circle cx="16.8" cy="9.7" r="2.5"/><path d="M16.4 14.4c2.2.2 3.7 1.7 4.1 4.1"/></svg>`,
  health: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z"/><path d="M17.5 4.5v3M16 6h3"/></svg>`,
};

export const ARROW = `<svg class="arrow" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h11M11 5.5 15.5 10 11 14.5"/></svg>`;
export const ARROW_UP = `<svg class="arrow" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16V5M5.5 9 10 4.5 14.5 9"/></svg>`;

export const LOGO_MARK = `<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#14121B"/><path d="M25.6 25.9a9.4 9.4 0 0 1-11.5-13.3 9.4 9.4 0 1 0 11.5 13.3Z" fill="#F6F0E4"/><circle cx="27.5" cy="12.5" r="1.7" fill="#FF6B45"/><path d="M13.8 27.8h9" stroke="#FF6B45" stroke-width="1.8" stroke-linecap="round"/></svg>`;

/** 카테고리별 글 대표 일러스트 (히어로/OG용). 다크 배경 위에 놓인다. */
export function coverArt(catKey) {
  const scenes = {
    love: `
      <circle cx="120" cy="120" r="86" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1.4" stroke-dasharray="3 7"/>
      <circle cx="120" cy="120" r="62" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-opacity=".4" stroke-width="1.4"/>
      <path d="M120 161s-33-20.3-33-44.4a18.4 18.4 0 0 1 33-12.4 18.4 18.4 0 0 1 33 12.4c0 24.1-33 44.4-33 44.4Z" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="2"/>
      <circle cx="182" cy="62" r="5" fill="currentColor"/>
      <circle cx="55" cy="176" r="3.2" fill="currentColor" fill-opacity=".7"/>
    `,
    work: `
      <circle cx="120" cy="120" r="86" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1.4" stroke-dasharray="3 7"/>
      <path d="M58 170h124" stroke="currentColor" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="68" y="132" width="26" height="38" rx="5" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2"/>
      <rect x="107" y="104" width="26" height="66" rx="5" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="2"/>
      <rect x="146" y="74" width="26" height="96" rx="5" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="2"/>
      <path d="M70 104c24-8 44-26 92-46" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 6"/>
      <path d="m156 53 11-2-3 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    money: `
      <circle cx="120" cy="120" r="86" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1.4" stroke-dasharray="3 7"/>
      <circle cx="102" cy="128" r="44" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-width="2"/>
      <circle cx="102" cy="128" r="33" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="1.4"/>
      <circle cx="152" cy="88" r="28" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="2"/>
      <path d="M139 88h26M152 75v26" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <circle cx="176" cy="150" r="4" fill="currentColor"/>
      <circle cx="62" cy="76" r="2.6" fill="currentColor" fill-opacity=".7"/>
    `,
    move: `
      <circle cx="120" cy="120" r="86" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1.4" stroke-dasharray="3 7"/>
      <path d="M58 118 118 68l60 50" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M76 106v62h84v-62" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      <path d="M108 168v-34h20v34" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      <path d="M48 182c26-4 44-20 70-22 24-2 40 8 70 4" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2 7"/>
      <circle cx="190" cy="163" r="4.5" fill="currentColor"/>
    `,
    people: `
      <circle cx="120" cy="120" r="86" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1.4" stroke-dasharray="3 7"/>
      <circle cx="98" cy="114" r="34" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2"/>
      <circle cx="146" cy="124" r="30" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2"/>
      <path d="M152 104l10 10m0-10-10 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-opacity=".6"/>
      <circle cx="182" cy="66" r="4" fill="currentColor"/>
      <circle cx="62" cy="166" r="2.8" fill="currentColor" fill-opacity=".7"/>
    `,
    health: `
      <circle cx="120" cy="120" r="86" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1.4" stroke-dasharray="3 7"/>
      <path d="M152 152a52 52 0 0 1-70-70 52 52 0 1 0 70 70Z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="2"/>
      <path d="M158 66v16M150 74h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M62 142c14 7 24 7 36 0s22-7 36 0 22 7 34 2" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="72" cy="74" r="3" fill="currentColor" fill-opacity=".7"/>
    `,
  };
  return `<svg class="cover-art" viewBox="0 0 240 240" role="img" aria-hidden="true" focusable="false">${scenes[catKey] || ''}</svg>`;
}

/* ==========================================================================
   카드 썸네일용 에디토리얼 커버 (2:1 가로, 레이어드 SVG)
   - 외부 요청 없이 인라인 SVG만 사용. 색은 카테고리 CSS 변수(--cat 등)를 그대로 써서
     라이트/다크 모드에 따라 자동으로 톤이 바뀐다.
   - 구성: 카테고리 EN 아이브로우 + NO.01~06 + 하단 캡션 + 고스트 넘버 + 레이어드 일러스트
   ========================================================================== */
const COVER_META = {
  love: { num: '01', caption: '재회 타이밍' },
  work: { num: '02', caption: '이직 타이밍' },
  money: { num: '03', caption: '새는 돈' },
  move: { num: '04', caption: '이사의 해' },
  people: { num: '05', caption: '관계의 선' },
  health: { num: '06', caption: '배터리 1%' },
};

const COVER_SCENES = {
  love: (p) => `
    <rect x="24" y="50" width="58" height="18" fill="url(#${p}-dots)" opacity=".65"/>
    <ellipse cx="258" cy="106" rx="124" ry="46" transform="rotate(-14 258 106)" fill="none" stroke="var(--cat)" stroke-opacity=".38" stroke-width="1.4" stroke-dasharray="2 7" stroke-linecap="round"/>
    <g filter="url(#${p}-sh)">
      <path d="M304 120c0 0-30-18.5-30-38.5 0-12.6 10-21.5 20.4-21.5 5 0 8.7 3.1 9.6 6.8.9-3.7 4.6-6.8 9.6-6.8C324 60 334 68.9 334 81.5 334 101.5 304 120 304 120Z" fill="var(--cat)" fill-opacity=".1" stroke="var(--cat)" stroke-opacity=".45" stroke-width="1.6"/>
      <path d="M244 152c0 0-48-29.5-48-62 0-20 16-32.5 32.2-32.5 8.8 0 15.8 5.2 15.8 13.4 0-8.2 7-13.4 15.8-13.4C276 57.5 292 70 292 90c0 32.5-48 62-48 62Z" fill="url(#${p}-main)" stroke="var(--cat)" stroke-width="2"/>
      <ellipse cx="213" cy="77" rx="10" ry="5.6" transform="rotate(-32 213 77)" fill="#fff" fill-opacity=".5"/>
    </g>
    <g transform="rotate(-6 96 132)" filter="url(#${p}-sh)">
      <rect x="42" y="102" width="108" height="60" rx="13" fill="var(--surface)" stroke="var(--cat)" stroke-opacity=".32" stroke-width="1.4"/>
      <circle cx="63" cy="124" r="10" fill="var(--cat)" fill-opacity=".16"/>
      <path d="M63 129.5s-4.6-2.8-4.6-5.9a2.6 2.6 0 0 1 4.6-1.7 2.6 2.6 0 0 1 4.6 1.7c0 3.1-4.6 5.9-4.6 5.9Z" fill="var(--cat)"/>
      <rect x="80" y="116" width="46" height="6" rx="3" fill="var(--cat)"/>
      <rect x="80" y="130" width="54" height="5" rx="2.5" fill="var(--ink)" opacity=".16"/>
      <rect x="80" y="142" width="34" height="5" rx="2.5" fill="var(--ink)" opacity=".16"/>
    </g>
    <path d="M346 58l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z" fill="var(--cat)" fill-opacity=".6"/>
    <circle cx="60" cy="80" r="2.2" fill="var(--cat)" fill-opacity=".5"/>
    <circle cx="368" cy="130" r="2" fill="var(--cat)" fill-opacity=".45"/>
  `,
  work: (p) => `
    <rect x="24" y="50" width="58" height="18" fill="url(#${p}-dots)" opacity=".65"/>
    <g stroke="var(--cat)" stroke-opacity=".16" stroke-width="1">
      <line x1="56" y1="72" x2="352" y2="72"/>
      <line x1="56" y1="112" x2="352" y2="112"/>
    </g>
    <line x1="56" y1="152" x2="352" y2="152" stroke="var(--cat)" stroke-opacity=".38" stroke-width="1.4"/>
    <g filter="url(#${p}-sh)">
      <rect x="88" y="116" width="32" height="36" rx="7" fill="var(--cat)" fill-opacity=".28"/>
      <rect x="132" y="94" width="32" height="58" rx="7" fill="var(--cat)" fill-opacity=".46"/>
      <rect x="176" y="70" width="32" height="82" rx="7" fill="url(#${p}-soft)"/>
      <rect x="220" y="42" width="32" height="110" rx="7" fill="url(#${p}-main)" stroke="var(--cat)" stroke-opacity=".45" stroke-width="1.2"/>
    </g>
    <line x1="227" y1="51" x2="245" y2="51" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
    <path d="M72 134C118 130 148 104 186 84 216 68 246 52 288 48" fill="none" stroke="var(--cat)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 7"/>
    <path d="m282 37 15 10-15 10" fill="none" stroke="var(--cat)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="72" cy="134" r="4.5" fill="var(--cat)"/>
    <g transform="rotate(5 322 84)" filter="url(#${p}-sh)">
      <rect x="292" y="50" width="62" height="68" rx="11" fill="var(--surface)" stroke="var(--cat)" stroke-opacity=".32" stroke-width="1.4"/>
      <circle cx="308" cy="68" r="8" fill="var(--cat)" fill-opacity=".18"/>
      <path d="m304.5 68 2.8 2.8 4.6-5.4" fill="none" stroke="var(--cat)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="301" y="84" width="42" height="5.5" rx="2.75" fill="var(--cat)"/>
      <rect x="301" y="96" width="32" height="4.6" rx="2.3" fill="var(--ink)" opacity=".16"/>
      <rect x="301" y="106" width="24" height="4.6" rx="2.3" fill="var(--ink)" opacity=".16"/>
    </g>
    <circle cx="368" cy="62" r="2" fill="var(--cat)" fill-opacity=".5"/>
  `,
  money: (p) => `
    <rect x="24" y="50" width="58" height="18" fill="url(#${p}-dots)" opacity=".65"/>
    <g transform="rotate(-4 276 102)" filter="url(#${p}-sh)">
      <rect x="208" y="56" width="136" height="94" rx="14" fill="var(--surface)" stroke="var(--cat)" stroke-opacity=".3" stroke-width="1.4"/>
      <rect x="224" y="74" width="46" height="7" rx="3.5" fill="var(--cat)"/>
      <rect x="224" y="92" width="90" height="5" rx="2.5" fill="var(--ink)" opacity=".14"/>
      <rect x="224" y="105" width="72" height="5" rx="2.5" fill="var(--ink)" opacity=".14"/>
      <rect x="224" y="118" width="56" height="5" rx="2.5" fill="var(--ink)" opacity=".14"/>
      <line x1="218" y1="134" x2="334" y2="134" stroke="var(--cat)" stroke-opacity=".32" stroke-width="1.2" stroke-dasharray="2 5"/>
    </g>
    <circle cx="244" cy="62" r="19" fill="url(#${p}-soft)" stroke="var(--cat)" stroke-opacity=".55" stroke-width="1.4"/>
    <circle cx="244" cy="62" r="11.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>
    <g filter="url(#${p}-sh)">
      <circle cx="142" cy="106" r="46" fill="url(#${p}-main)" stroke="var(--cat)" stroke-width="2"/>
      <circle cx="142" cy="106" r="34" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-dasharray="2 5"/>
      <text x="142" y="119" text-anchor="middle" class="cv-won">₩</text>
    </g>
    <path d="M180 156C220 176 268 174 318 150" fill="none" stroke="var(--cat)" stroke-opacity=".45" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2 6"/>
    <circle cx="216" cy="162" r="7" fill="var(--cat)" fill-opacity=".55"/>
    <circle cx="254" cy="166" r="5" fill="var(--cat)" fill-opacity=".4"/>
    <circle cx="288" cy="160" r="3.6" fill="var(--cat)" fill-opacity=".28"/>
  `,
  move: (p) => `
    <rect x="24" y="50" width="58" height="18" fill="url(#${p}-dots)" opacity=".65"/>
    <path d="M32 132C86 72 190 40 286 52" fill="none" stroke="var(--cat)" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 7"/>
    <circle cx="32" cy="132" r="4.5" fill="var(--cat)"/>
    <g filter="url(#${p}-sh)">
      <path d="M292 66c0 0-12-14.5-12-22.5a12 12 0 1 1 24 0c0 8-12 22.5-12 22.5Z" fill="var(--cat)"/>
      <circle cx="292" cy="43" r="4.4" fill="var(--surface)"/>
    </g>
    <line x1="44" y1="158" x2="356" y2="158" stroke="var(--cat)" stroke-opacity=".35" stroke-width="1.4" stroke-linecap="round"/>
    <g filter="url(#${p}-sh)">
      <rect x="62" y="112" width="58" height="46" rx="7" fill="url(#${p}-soft)" stroke="var(--cat)" stroke-opacity=".45" stroke-width="1.4"/>
      <line x1="91" y1="112" x2="91" y2="158" stroke="var(--cat)" stroke-opacity=".42" stroke-width="1.4"/>
      <rect x="70" y="82" width="42" height="30" rx="6" fill="var(--surface)" stroke="var(--cat)" stroke-opacity=".42" stroke-width="1.4"/>
      <line x1="91" y1="82" x2="91" y2="112" stroke="var(--cat)" stroke-opacity=".42" stroke-width="1.4"/>
    </g>
    <g filter="url(#${p}-sh)">
      <rect x="236" y="46" width="13" height="28" rx="3" fill="var(--cat)" fill-opacity=".75"/>
      <path d="M146 86 206 42 266 86Z" fill="url(#${p}-main)" stroke="var(--cat)" stroke-width="2" stroke-linejoin="round"/>
      <rect x="158" y="86" width="96" height="72" rx="6" fill="var(--surface)" stroke="var(--cat)" stroke-width="2"/>
      <rect x="194" y="114" width="24" height="44" rx="4" fill="url(#${p}-main)"/>
      <rect x="170" y="100" width="17" height="17" rx="4" fill="var(--cat)" fill-opacity=".3" stroke="var(--cat)" stroke-width="1.4"/>
      <rect x="225" y="100" width="17" height="17" rx="4" fill="var(--cat)" fill-opacity=".3" stroke="var(--cat)" stroke-width="1.4"/>
    </g>
    <circle cx="340" cy="70" r="2.2" fill="var(--cat)" fill-opacity=".5"/>
  `,
  people: (p) => `
    <line x1="214" y1="36" x2="214" y2="172" stroke="var(--cat)" stroke-opacity=".3" stroke-width="1.4" stroke-dasharray="2 6" stroke-linecap="round"/>
    <g filter="url(#${p}-sh)">
      <path d="M84 58h42a12 12 0 0 1 12 12v16a12 12 0 0 1-12 12H96l-12 12 2-12h-2a12 12 0 0 1-12-12V70a12 12 0 0 1 12-12Z" fill="var(--surface)" stroke="var(--cat)" stroke-opacity=".55" stroke-width="1.6"/>
    </g>
    <circle cx="89" cy="78" r="3.4" fill="var(--cat)" fill-opacity=".55"/>
    <circle cx="104" cy="78" r="3.4" fill="var(--cat)" fill-opacity=".55"/>
    <circle cx="119" cy="78" r="3.4" fill="var(--cat)" fill-opacity=".55"/>
    <clipPath id="${p}-lens"><circle cx="246" cy="102" r="48"/></clipPath>
    <g filter="url(#${p}-sh)">
      <circle cx="196" cy="102" r="48" fill="var(--cat)" fill-opacity=".22" stroke="var(--cat)" stroke-width="2"/>
    </g>
    <g clip-path="url(#${p}-lens)">
      <circle cx="196" cy="102" r="48" fill="url(#${p}-main)"/>
    </g>
    <circle cx="246" cy="102" r="48" fill="none" stroke="var(--cat)" stroke-width="2" stroke-dasharray="5 6" stroke-linecap="round"/>
    <g filter="url(#${p}-sh)">
      <rect x="306" y="58" width="58" height="38" rx="12" fill="var(--surface)" stroke="var(--cat)" stroke-opacity=".55" stroke-width="1.6"/>
      <path d="M348 96l-4 10-9-10" fill="var(--surface)" stroke="var(--cat)" stroke-opacity=".55" stroke-width="1.6" stroke-linejoin="round"/>
    </g>
    <circle cx="320" cy="77" r="3.2" fill="var(--cat)" fill-opacity=".5"/>
    <circle cx="334" cy="77" r="3.2" fill="var(--cat)" fill-opacity=".5"/>
    <circle cx="348" cy="77" r="3.2" fill="var(--cat)" fill-opacity=".5"/>
    <rect x="24" y="152" width="56" height="18" fill="url(#${p}-dots)" opacity=".65"/>
  `,
  health: (p) => `
    <rect x="24" y="50" width="46" height="18" fill="url(#${p}-dots)" opacity=".65"/>
    <circle cx="90" cy="66" r="2.2" fill="var(--cat)" fill-opacity=".55"/>
    <circle cx="352" cy="138" r="2.4" fill="var(--cat)" fill-opacity=".45"/>
    <path d="M128 48l2.2 5.4 5.4 2.2-5.4 2.2-2.2 5.4-2.2-5.4-5.4-2.2 5.4-2.2z" fill="var(--cat)" fill-opacity=".5"/>
    <mask id="${p}-moon" maskUnits="userSpaceOnUse">
      <rect x="220" y="20" width="150" height="130" fill="#fff"/>
      <circle cx="330" cy="72" r="37" fill="#000"/>
    </mask>
    <g filter="url(#${p}-sh)">
      <circle cx="300" cy="86" r="46" fill="url(#${p}-main)" mask="url(#${p}-moon)"/>
    </g>
    <g filter="url(#${p}-sh)">
      <rect x="68" y="88" width="122" height="56" rx="13" fill="var(--surface)" stroke="var(--cat)" stroke-width="2.4"/>
      <rect x="194" y="106" width="9" height="20" rx="4" fill="var(--cat)"/>
      <rect x="79" y="98" width="22" height="36" rx="5" fill="url(#${p}-main)"/>
      <rect x="107" y="98" width="22" height="36" rx="5" fill="var(--cat)" fill-opacity=".15"/>
      <rect x="135" y="98" width="22" height="36" rx="5" fill="var(--cat)" fill-opacity=".15"/>
      <rect x="163" y="98" width="22" height="36" rx="5" fill="var(--cat)" fill-opacity=".15"/>
    </g>
    <path d="M92 166c14-8 28-8 42 0s28 8 42 0 28-8 42 0 28 8 42 0" fill="none" stroke="var(--cat)" stroke-opacity=".4" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M156 181c12-6 24-6 36 0s24 6 36 0 24-6 36 0" fill="none" stroke="var(--cat)" stroke-opacity=".22" stroke-width="1.6" stroke-linecap="round"/>
  `,
};

export function cardCover(a) {
  const key = COVER_SCENES[a.category] ? a.category : 'love';
  const p = `cv-${a.slug || key}`;
  const meta = COVER_META[key];
  const num = a.coverNum || meta.num;
  const caption = a.coverCaption || meta.caption;
  const eyebrow = String(a.eyebrow || '').toUpperCase().replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<svg class="card-cover" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="${p}-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" style="stop-color:var(--cat-glow);stop-opacity:.6"/>
        <stop offset=".55" style="stop-color:var(--cat-glow);stop-opacity:.2"/>
        <stop offset="1" style="stop-color:var(--cat-glow);stop-opacity:0"/>
      </radialGradient>
      <linearGradient id="${p}-main" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style="stop-color:var(--cat-glow)"/>
        <stop offset="1" style="stop-color:var(--cat)"/>
      </linearGradient>
      <linearGradient id="${p}-soft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color:var(--cat-glow);stop-opacity:.95"/>
        <stop offset="1" style="stop-color:var(--cat);stop-opacity:.62"/>
      </linearGradient>
      <pattern id="${p}-dots" width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx="1.6" cy="1.6" r="1.05" style="fill:var(--cat)" fill-opacity=".28"/>
      </pattern>
      <filter id="${p}-sh" x="-35%" y="-35%" width="170%" height="190%">
        <feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#14121b" flood-opacity=".2"/>
      </filter>
    </defs>
    <circle cx="322" cy="30" r="128" fill="url(#${p}-glow)"/>
    <rect x="9" y="9" width="382" height="182" rx="14" fill="none" stroke="var(--cat)" stroke-opacity=".18" stroke-width="1.2"/>
    ${COVER_SCENES[key](p)}
    <g class="cv-type">
      <text x="26" y="35" class="cv-en">${eyebrow}</text>
      <text x="374" y="35" class="cv-en" text-anchor="end">NO. ${num}</text>
      <line x1="26" y1="45" x2="64" y2="45" stroke="var(--cat)" stroke-opacity=".55" stroke-width="1.6"/>
      <text x="24" y="188" class="cv-kr">${caption}</text>
      <text x="382" y="192" class="cv-num" text-anchor="end">${num}</text>
    </g>
  </svg>`;
}

