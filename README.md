# 고민노트 (GOMIN NOTE) — 밤 11시 고민 매거진

`paljagochi.com`으로 20대 초중반의 **연애·재회·이직·돈·이사·인간관계·번아웃** 검색 유입을 보내고,
각 글의 셀프 체크와 CTA를 통해 **팔자고치 무료 판정(`/ask?q=<id>`) → 1,500원 티켓 결제**로 이어지게 만든
외부 고민 매거진 정적 사이트입니다. (아직 새 GitHub 저장소·운영 배포는 하지 않은 로컬 완성본)

- 위치: `/workspace/saju-gomin-magazine/`
- 사이트 주소(임시): `https://gomin.paljagochi.com` — `data/site.mjs`의 `origin` 또는 `SITE_ORIGIN` 환경변수로 바꾸고 다시 빌드하면
  canonical · OG URL · sitemap · robots · feed · JSON-LD가 한 번에 바뀝니다.
- 의존 패키지: **없음** (빌드·검증·서버 모두 Node 20+ 표준 모듈만 사용). OG 이미지·스크린샷만 Playwright 사용.

---

## 1. 빠르게 실행하기

```bash
cd /workspace/saju-gomin-magazine

npm run build       # data/articles/*.mjs → index.html · articles/*.html · sitemap.xml · robots.txt · feed.xml · llms.txt · 404.html
npm run og          # assets/og/*.png (1200×630) · assets/apple-touch-icon.png 다시 만들기 (글 추가/제목 변경 시)
npm run validate    # HTML 유효성 · 내부 링크 · CTA UTM · JSON-LD · sitemap/robots/feed · 셀프 체크 검증 (오류 시 exit 1)
npm run serve       # http://127.0.0.1:4173 미리보기 서버
npm run screenshot  # 모바일(390×844)·데스크톱(1280×900) 미리보기 + 화면 QA → /workspace/downloads/*.png, preview/report.json
npm run all         # build → validate → screenshot 한 번에
```

> 이 리눅스 샌드박스에서는 Playwright 브라우저 라이브러리(`libnspr4` 등)를 `/workspace/.pw-libs`에 따로 풀어 두고
> `/workspace/paljagochi/node_modules/playwright`를 빌려 씁니다 (`scripts/pw.mjs`가 자동으로 찾음).
> 일반 PC에서는 `npm i -D playwright && npx playwright install chromium` 후 그대로 실행하면 됩니다.

---

## 2. 폴더 구조

```
saju-gomin-magazine/
├── index.html                     # 홈 (히어로 · 인기 고민 3 · 카테고리 필터 + 검색 · 고민 노트 6 · 한마디 · CTA 밴드)
├── articles/
│   ├── love-reunion.html          # 재회
│   ├── work-change.html           # 이직
│   ├── money-leak.html            # 돈
│   ├── move-house.html            # 이사
│   ├── people-friend.html         # 친구/인간관계
│   └── health-burnout.html        # 번아웃
├── 404.html
├── sitemap.xml · robots.txt · feed.xml · llms.txt
├── data/
│   ├── site.mjs                   # 사이트 설정 · 카테고리 · 팔자고치 CTA URL 단일 출처(askUrl)
│   └── articles/                  # 글 6편의 본문·메타·셀프 체크 3문항×2·CTA 문구 (소스 오브 트루스)
├── scripts/
│   ├── build.mjs                  # 정적 HTML 생성기
│   ├── art.mjs                    # 카테고리 아이콘 · 로고 · 커버 일러스트 SVG
│   ├── make-og.mjs                # OG 이미지(1200×630) · apple-touch-icon(180×180)
│   ├── validate.mjs               # 정적 검증 스크립트
│   ├── screenshot.mjs             # Playwright 스크린샷 + 화면 QA
│   ├── serve.mjs                  # 로컬 정적 서버
│   └── pw.mjs                     # Playwright 로더(환경 대응)
├── src/
│   ├── styles.css                 # 디자인 시스템 (웜 아이보리 라이트 / 미드나잇 다크, 모바일 퍼스트)
│   └── app.js                     # 테마 토글 · 카테고리 필터/검색 · 셀프 체크 · 읽기 진행률 · 목차 하이라이트
├── assets/
│   ├── favicon.svg · logo-mark.svg · apple-touch-icon.png
│   └── og/                        # default.png + 글별 OG 이미지 6장
├── preview/
│   └── report.json                # 화면 QA 결과 (넘침·콘솔오류·인터랙션 체크)
└── README.md
```

글을 고치거나 새로 추가할 때는 `data/articles/<slug>.mjs`만 수정 → `npm run og`(새 글/제목 변경 시) → `npm run build` → `npm run validate` 순서면 됩니다.
`validate.mjs`는 글 6편·id 매핑·`sitemap` 등이 맞지 않으면 실패하므로, 글 수를 늘릴 때는 검증 기대값(6 → N)도 함께 고쳐 주세요.

---

## 3. 초기 콘텐츠 6편과 팔자고치 연결표

`paljagochi` PR #1(`feat/topic-pages-ui`, `/q/<id>` 주제 페이지 6개)의 승인 주제·질문과 1:1로 맞췄습니다.

| # | 고민 id (`q`) | 글 파일 (`utm_content`) | 카테고리 | 제목 | 팔자고치 주제 질문 (`/q/<id>`) |
|---|---|---|---|---|---|
| 1 | `love-reunion` | `love-reunion` | 연애 · 재회 | 헤어진 사람한테 연락 올까? 사주로 보는 재회 타이밍 3가지 신호 | 헤어진 지 석 달 됐는데, 지금 다시 연락해도 될까? |
| 2 | `work-change` | `work-change` | 일 · 이직 | 올해 이직해도 될까? 면접 붙는 달 vs 버텨야 하는 달 구분법 | 지금 회사 2년 차인데 이직 준비를 지금 시작해도 될까? |
| 3 | `money-leak` | `money-leak` | 돈 · 재물 | 열심히 버는데 돈이 자꾸 새는 이유, 내 사주 재물 흐름 체크 | 아껴 쓰는데도 돈이 자꾸 새. 언제쯤 모이기 시작할까? |
| 4 | `move-house` | `move-house` | 이사 · 이동 | 이사하면 풀리는 해 vs 움직이면 손해 보는 해 기준 | 전세 계약이 끝나서 이사해야 해. 언제 옮기는 게 좋을까? |
| 5 | `people-friend` | `people-friend` | 친구 · 관계 | 자꾸 나만 손해 보는 인간관계, 정리해야 할 타이밍 보는 법 | 오래된 친구랑 자꾸 서운한 일이 생겨. 거리를 둬야 할까? |
| 6 | `health-burnout` | `health-burnout` | 번아웃 · 컨디션 | 아무것도 하기 싫은 번아웃, 내 탓이 아니라 기운이 빠지는 시기일 때 | 번아웃이 와서 아무것도 하기 싫어. 언제쯤 회복될까? |

### CTA 링크 규칙 (모든 CTA 공통)

```
https://paljagochi.com/ask?q=<id>&utm_source=gomin_mag&utm_medium=article&utm_content=<slug>
```

- 단일 출처: `data/site.mjs` → `paljagochi.askUrl(id, slug)`.
- 글마다 CTA 카드 **2개(중간·하단)** + 데스크톱 사이드바 CTA 1개 = CTA 링크 3개. 홈에는 인기 카드 3 + 고민 카드 6 + CTA 밴드 1 = 10개.
- 모든 CTA 링크는 `target="_blank" rel="noopener"`, `q`와 `utm_content`는 1:1(`id === slug`), 승인된 6개 id만 허용.
- 풋터의 `https://paljagochi.com` 링크는 CTA가 아닌 브랜드 링크(쿼리 없음).
- CTA 문구(요건 그대로): **“생일만 넣으면 내 사주 기준으로 타이밍만 딱 짚어줘요”** → 버튼 **“팔자고치 무료 판정 먼저 보기 →”**, 보조 문구 “생년월일만 입력하면 돼요 · 처음 두 번은 무료, 이후 티켓 1장 1,500원”.

> 참고: 팔자고치 실제 요금은 가입 선물 티켓 2장(처음 두 번 무료) + 1장 1,500원(3장 3,900 / 10장 9,900)입니다. 사이트의 무료 문구는 이 사실과 맞췄습니다.

---

## 4. 구현한 기능

### 디자인 · UI/UX
- **브랜드**: `고민노트 · 밤 11시 연애·이직·타이밍 매거진`. 무속·점집 느낌을 빼고, 웜 아이보리(#F6F1E8) × 미드나잇(#14121B) × 코랄(#E8461F) 팔레트와 명조 계열 제목(Noto Serif KR/Nanum Myeongjo) + 산세리프 본문으로 잡지 느낌을 냈습니다.
- **모바일 퍼스트**: 390px 기준으로 설계, 360 / 390 / 430 / 768 / 1024 / 1280px에서 가로 넘침 0. 본문 17px·행간 1.88, `word-break: keep-all`로 한글 읽기 최적화.
- **라이트/다크 모드**: `밤/낮` 토글 (`localStorage: gomin-theme`), 시스템 설정 자동 반영, 첫 페인트 전 인라인 스크립트로 깜빡임 없음.
- **홈**: 다크 히어로(달·메모지 일러스트) → 인기 고민 TOP 3(모바일 가로 스와이프) → 카테고리 칩 필터 + 검색 + 6개 카드 그리드(빈 결과 상태 포함) → 밤 11시 한마디 → 3단계 CTA 밴드 → 풋터.
- **글 페이지**: 읽기 진행률 바, 브레드크럼, 카테고리 글로우 히어로(일러스트), 3줄 요약, 접이식(모바일)/고정(데스크톱) 목차 + 현재 위치 강조, 카테고리별 컴포넌트(신호 카드·비교 카드·대화 예시·표·번호/점 목록·안내 박스), 관련 글 3개.
- **셀프 체크 (글마다 2개 × 3문항)**: 글 중간 `SELF CHECK` + 하단 `LAST CHECK`. 체크박스는 54px 터치 타깃, 선택 수에 따라 카운트(`n / 3`)·진행 막대·결과 문구(`data-msg-0..3`)가 즉시 바뀌고 `aria-live="polite"`로 읽어 줌. 자바스크립트 없이도 문구 0번이 보임.
- **CTA 카드**: 글 중간·하단 + 데스크톱 사이드바. 하단 카드는 가장 큰 비주얼(Radial 글로우·궤도 장식).
- **접근성**: skip link, `main`/`header`/`footer` 랜드마크, `aria-pressed`(필터·테마), 라벨 있는 체크박스, `aria-current`, 포커스 링, `prefers-reduced-motion`, 인쇄용 CSS.
- **외부 요청 0**: 웹폰트 CDN·이미지 CDN 없이 시스템 폰트와 인라인 SVG만 사용 → 빠르고 오프라인에서도 깨지지 않음.

### SEO
- 모든 페이지: 고유 `<title>` · meta description(50~160자) · canonical · OG/Twitter 카드 · `og:image` 1200×630(글별 생성).
- 글 페이지 JSON-LD: `Article`(headline·description·datePublished·dateModified·author·publisher·image·wordCount·about·isPartOf…) + `BreadcrumbList`.
- 홈 JSON-LD: `WebSite` + `ItemList`(6편).
- `sitemap.xml`(7개 URL) · `robots.txt`(Sitemap 포함) · `feed.xml`(RSS 2.0) · `llms.txt` · `404.html`(noindex).
- 정적 HTML을 미리 렌더링해 JS 없이도 전체 글을 읽고 이동할 수 있음.

---

## 5. 검증 결과 (2026-12-18)

- `npm run validate`: **✅ 통과** — 페이지 8개, 오류 0, 경고 0
  - HTML 태그 짝·중복 id·엔티티(8페이지), 내부 링크·앵커·자산 존재
  - CTA 링크 규격(q/utm_source/utm_medium/utm_content, 글별 q↔slug 일치, mid/bottom CTA 카드 링크 문자열)
  - Article/Breadcrumb/ItemList JSON-LD, canonical·og:url·og:image, sitemap 7 URL, robots, feed 6 item, llms
  - 글마다 셀프 체크 2개·체크박스 3개·결과 문구 4개·`aria-live`, 관련 글 3개, 본문 분량(1,500자+)
  - 깨진 링크·나쁜 UTM·태그 불일치를 일부러 넣어 실패하는지도 확인(네거티브 테스트 exit 1)
- `npm run screenshot`: **✅ 통과** — 체크 26건, 오류 0
  - 모바일 390×844 / 데스크톱 1280×900 전체·첫 화면 스크린샷
  - 카테고리 필터·주소 반영·검색·빈 결과·초기화, 셀프 체크 2/3→3/3 문구 변경, 테마 토글, 읽기 진행률, 데스크톱 목차 sticky
  - 전 페이지 × 폭 6개(360~1280): HTTP 200 · **가로 넘침 0**
  - 콘솔 오류 0 · 실패한 요청 0 · 기본 접근성 통과

### 미리보기 스크린샷 (`/workspace/downloads/`)

| 파일 | 내용 |
|---|---|
| `saju-mag-preview-mobile.png` | **요건**: 홈 전체 페이지, 390×844 뷰포트·DSF 2 |
| `saju-mag-preview-desktop.png` | **요건**: 홈 전체 페이지, 1280×900 |
| `saju-mag-preview-mobile-fold.png` | 홈 첫 화면(390×844) |
| `saju-mag-preview-desktop-fold.png` | 홈 첫 화면(1280×900) |
| `saju-mag-preview-article-mobile.png` | 글(재회) 첫 화면 모바일 |
| `saju-mag-preview-article-check-mobile.png` | 셀프 체크 3문항 선택 상태 모바일 |
| `saju-mag-preview-article-cta-mobile.png` | 하단 CTA 카드 모바일 |
| `saju-mag-preview-article-mobile-dark.png` | 글 모바일 다크 모드 |
| `saju-mag-preview-article-desktop.png` | 글(이직) 첫 화면 데스크톱 |
| `saju-mag-preview-desktop-dark.png` | 홈 데스크톱 다크 모드 |

---

## 6. 배포 전에 정할 것 · 남은 일

1. **최종 도메인 확정** — 지금 canonical·OG·sitemap은 `https://gomin.paljagochi.com` 기준입니다.
   예: `SITE_ORIGIN=https://원하는주소 npm run build && npm run validate`.
   (paljagochi.com 소유 도메인의 서브도메인을 기본값으로 두었고, 다른 도메인으로 배포해도 상대 링크는 그대로 동작합니다.)
2. **저장소 생성·배포** — 요건대로 아직 새 GitHub 저장소를 만들지 않았습니다. 정적 산출물(index.html·articles/·assets/·src/ 등)을
   Cloudflare Pages 또는 GitHub Pages에 올리면 됩니다. `_headers`/캐시 정책은 배포 방식이 정해지면 추가.
3. **팔자고치 PR #1 반영 확인** — `/ask?q=<id>`가 운영에 올라온 뒤 CTA 6개(`q` 값)가 실제로 질문을 채우는지 실기기 1회 확인.
4. **서치 콘솔·GA4** — 배포 후 sitemap 제출, GA4에서 `utm_source=gomin_mag` 유입·`/ask` 전환 확인(현재 측정 전).
5. **문의 채널** — 글 하단·풋터에 운영자 문의 이메일/링크는 아직 넣지 않았습니다(브랜드 링크만 `paljagochi.com`).
