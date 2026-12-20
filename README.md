# 고민노트 (GOMIN NOTE) — 밤 11시 고민 매거진

20대 초중반의 **연애·이직·돈·이사·인간관계·번아웃** 검색 유입을 받아, 글마다 있는 셀프 체크와 CTA로
**팔자고치 무료 판정(`/ask?q=<id>`) → 티켓 결제**로 이어 주는 정적 매거진 사이트입니다.

| 항목 | 값 (2026-12-20 기준) |
|---|---|
| 운영 주소 | https://gomin.paljagochi.com/ |
| 호스팅 | Cloudflare Pages 프로젝트 `gomin-note` (이 저장소 `main`) |
| 글 수 | 14편 (12/18 6편 + 12/20 8편) |
| GA4 | `G-RJ2HZSKMZT` — 팔자고치와 **같은 속성** (`allow_google_signals: false`) |
| 검색 등록 | 구글·네이버 소유 확인 메타, IndexNow 키 파일(`01e6da93….txt`) 있음 |
| 팔자고치 꼬리표 | `utm_source=gomin_note` · `utm_medium=article` · `utm_content=<slug>` |
| 의존 패키지 | 없음 (Node 20+ 표준 모듈만). OG 이미지·스크린샷만 Playwright |

사이트 주소는 `data/site.mjs`의 `origin`(또는 `SITE_ORIGIN` 환경변수) 한 곳에서 정하고, 다시 빌드하면
canonical · OG URL · sitemap · robots · feed · JSON-LD가 한 번에 바뀝니다.

---

## 1. 명령

```bash
npm run build       # data/ → index.html · articles/*.html · sitemap.xml · robots.txt · feed.xml · llms.txt · 404.html
npm run og          # assets/og/*.png (1200×630) · apple-touch-icon — 새 글·제목 바꿀 때
npm run validate    # HTML·내부 링크·CTA 꼬리표·JSON-LD·sitemap/robots/feed·셀프 체크 검사 (실패 시 exit 1)
npm run serve       # http://127.0.0.1:4173 미리보기
npm run screenshot  # 모바일 390×844·데스크톱 1280×900 화면 QA → preview/report.json
npm run all         # build → validate → screenshot
```

- 빌드 산출물(`index.html`, `articles/*.html`, `sitemap.xml` 등)도 **커밋합니다.** Pages는 저장소에 있는 파일을 그대로 냅니다.
- Playwright가 필요한 명령(`og`, `screenshot`)은 `npm i -D playwright && npx playwright install chromium` 뒤에 씁니다
  (`scripts/pw.mjs`가 설치된 Playwright를 찾음).
- Windows에서 빌드하면 git이 줄바꿈(LF↔CRLF) 경고를 내지만 내용은 같습니다.

## 2. 글 추가·수정 순서

1. `data/articles/<slug>.mjs` 작성 (본문·메타·셀프 체크 3문항×2·CTA 문구). `id`는 `slug`와 같게.
2. `data/articles/index.mjs`에 import 추가, `rank`로 순서 지정.
3. `data/site.mjs`의 `paljagochi.questions`에 `<id>: '질문 문장'` 추가 — **팔자고치에 같은 id·같은 문장이 있어야 합니다**(3장).
4. `npm run og` → `npm run build` → `npm run validate`.
5. **글 수를 바꾸면 `scripts/validate.mjs`의 기대값도 고칩니다**(지금 14: 글 수·홈 카드·ItemList·feed item, sitemap은 글 수+1=15).
6. 커밋 → `main`에 올리면 Pages가 배포합니다.

## 3. 팔자고치 연결 (가장 중요)

### CTA 주소 (모든 CTA 공통, 한 곳에서 만듦: `data/site.mjs` → `paljagochi.askUrl(id, slug)`)

```
https://paljagochi.com/ask?q=<id>&utm_source=gomin_note&utm_medium=article&utm_content=<slug>
```

- 팔자고치 쪽: `/ask?q=<id>`로 들어오면 `src/content/popularQuestions.ts`에서 그 id의 질문을 찾아 고민 칸을 채우고,
  생일이 없으면 생일 화면을 거쳐 같은 고민으로 돌아옵니다(팔자고치 D260). **모르는 id면 빈 칸으로 열립니다.**
- 질문 문장은 고민노트 `paljagochi.questions`와 팔자고치 `popularQuestions.ts`가 **글자까지 같아야** 합니다
  (2026-12-20 14개 모두 같음 확인). 한쪽만 고치지 않기.
- 글마다 CTA 3개(중간·하단 카드 + 데스크톱 사이드바), 홈은 인기 카드 3 + 글 카드 14 + CTA 밴드 1.
  모두 `target="_blank" rel="noopener"`. 풋터 `paljagochi.com` 링크는 브랜드 링크(꼬리표 없음).
- CTA 문구: “생일만 넣으면 내 사주 기준으로 타이밍만 딱 짚어줘요” → 버튼 “팔자고치 무료 판정 먼저 보기 →”,
  보조 문구 “생년월일만 입력하면 돼요 · 처음 두 번은 무료, 이후 티켓 1장 1,500원”.
  팔자고치 요금(가입 선물 티켓 2장, 1장 1,500원 / 3장 3,900원 / 10장 9,900원)이 바뀌면 같이 고칩니다.

### 측정에서 보이는 것 / 안 보이는 것

- 팔자고치 회원 기록(`pj_src` 쿠키)에는 `gomin_note`만 남습니다 → "고민노트에서 왔다"까지.
- 어느 글에서 왔는지(`utm_content`)는 **GA4에서만** 보입니다.
- 고민노트 안에서 CTA 클릭 이벤트는 따로 보내지 않습니다. 클릭 수는 팔자고치 도착 수로 봅니다.

### 글 14편과 고민 id

| # | id = slug | 카테고리 | 제목 | 팔자고치 질문 |
|---|---|---|---|---|
| 1 | `love-reunion` | 연애 · 재회 | 헤어진 사람한테 연락 올까? 사주로 보는 재회 타이밍 3가지 신호 | 헤어진 지 석 달 됐는데, 지금 다시 연락해도 될까? |
| 2 | `work-change` | 일 · 이직 | 올해 이직해도 될까? 면접 붙는 달 vs 버텨야 하는 달 구분법 | 지금 회사 2년 차인데 이직 준비를 지금 시작해도 될까? |
| 3 | `money-leak` | 돈 · 재물 | 열심히 버는데 돈이 자꾸 새는 이유, 내 사주 재물 흐름 체크 | 아껴 쓰는데도 돈이 자꾸 새. 언제쯤 모이기 시작할까? |
| 4 | `move-house` | 이사 · 이동 | 이사하면 풀리는 해 vs 움직이면 손해 보는 해 기준 | 전세 계약이 끝나서 이사해야 해. 언제 옮기는 게 좋을까? |
| 5 | `people-friend` | 친구 · 관계 | 자꾸 나만 손해 보는 인간관계, 정리해야 할 타이밍 보는 법 | 오래된 친구랑 자꾸 서운한 일이 생겨. 거리를 둬야 할까? |
| 6 | `health-burnout` | 번아웃 · 컨디션 | 아무것도 하기 싫은 번아웃, 내 탓이 아니라 기운이 빠지는 시기일 때 | 번아웃이 와서 아무것도 하기 싫어. 언제쯤 회복될까? |
| 7 | `love-confess` | 연애 · 썸 | 두 달째 썸인데 이번 달에 고백해도 될까? 고백 타이밍 보는 3가지 신호 | 두 달째 썸인데 이번 달에 고백해도 될까? |
| 8 | `work-quit` | 일 · 퇴사 | 일이 너무 안 맞아서 그만두고 싶을 때, 퇴사 시기 정하는 기준 | 일이 너무 안 맞아서 그만두고 싶어. 언제 나가는 게 좋을까? |
| 9 | `health-sleep` | 수면 · 리듬 | 요즘 잠을 늦게 자서 하루 종일 피곤할 때, 수면 리듬 잡는 3단계 | 요즘 잠을 늦게 자서 하루 종일 피곤해. 리듬을 어떻게 잡지? |
| 10 | `people-family` | 가족 · 진로 | 엄마랑 진로 문제로 크게 싸웠을 때, 대화를 다시 여는 법 | 엄마랑 진로 문제로 크게 싸웠어. 어떻게 풀어야 할까? |
| 11 | `love-new` | 연애 · 새 인연 | 연애를 오래 쉬었는데 새해엔 인연이 올까? 새 인연을 부르는 3가지 신호 | 연애를 너무 오래 쉬었어. 언제쯤 새 인연이 올까? |
| 12 | `money-side` | 돈 · 부업 | 월급만으론 부족할 때, 새해에 부업 시작해도 될까? 연초에 따져 볼 3가지 | 월급만으론 부족해서 부업을 시작하려는데 지금 괜찮을까? |
| 13 | `people-club` | 사람 · 새 모임 | 새 모임·동아리에서 아무와도 못 친해졌을 때, 친해지는 타이밍 보는 법 | 새 동아리에 들어갔는데 아무랑도 못 친해졌어. 언제쯤 편해질까? |
| 14 | `health-gym` | 건강 · 운동 | 새해에 헬스 다시 시작할까? 작심삼일로 끝내지 않는 시작 기준 | 헬스를 다시 시작하고 싶은데 이번 달에 끊어도 될까? |

팔자고치에는 고민노트에 아직 글이 없는 고민 id도 있습니다(예: `money-big`, `love-fight`, `work-salary`, `move-holiday`).
새 글은 이 중에서 고르면 팔자고치 쪽을 고치지 않아도 됩니다.

## 4. 글 쓰는 규칙

- 팔자고치 금지 표현과 맞춥니다: 질병 단정, 투자·대출 권유, 공포 조성, "반드시 성공" 같은 보장 금지.
  건강 글은 생활·컨디션만(진단·약·다이어트 X). 이런 말을 **부정하는 안전 문구**("대출을 권하는 말이 아니에요")는 괜찮습니다.
- 글 문장은 팔자고치 콘텐츠 검수(content/ → QA)를 거치지 않으니, 새 글은 팔자고치 `src/content/banned.ts` 규칙으로 한 번 대조합니다
  (2026-12-20 14편 대조: 걸린 4건 모두 안전 문구).
- 위기 안내(109 · 1577-0199 · 1388)는 `data/site.mjs`의 `healthNote`로 모든 페이지 풋터에 나갑니다.

## 5. 폴더 구조

```
gomin-note/
├── index.html · 404.html · sitemap.xml · robots.txt · feed.xml · llms.txt   # 빌드 산출물 (커밋함)
├── articles/<slug>.html          # 빌드 산출물 14개
├── 01e6da93….txt                 # IndexNow 키
├── data/
│   ├── site.mjs                  # 사이트 설정 · 카테고리 · 팔자고치 질문 · CTA 주소(askUrl)
│   └── articles/                 # 글 원본 14개 + index.mjs (원본은 여기)
├── scripts/
│   ├── build.mjs                 # 정적 HTML 생성
│   ├── validate.mjs              # 정적 검사 (기대 글 수 14가 박혀 있음)
│   ├── art.mjs                   # 아이콘 · 로고 · 커버 SVG
│   ├── make-og.mjs               # OG 이미지 · apple-touch-icon
│   ├── screenshot.mjs · pw.mjs   # Playwright 화면 QA
│   └── serve.mjs                 # 로컬 서버
├── src/styles.css · src/app.js   # 디자인 · 테마 토글 · 필터/검색 · 셀프 체크 · 읽기 진행률 · 목차
├── assets/                       # favicon · 로고 · og/*.png (default + 글 14)
└── preview/report.json           # 화면 QA 결과
```

주소는 `.html` 없는 주소(`/articles/love-reunion`)로 통일했습니다(Pages가 `.html`을 308로 넘김). canonical·sitemap·내부 링크도 같습니다.

## 6. 화면·SEO 요약

- 웜 아이보리 × 미드나잇 × 코랄, 명조 제목 + 산세리프 본문, 모바일 우선(360~1280px 가로 넘침 0 목표), 밤/낮 토글(`localStorage: gomin-theme`).
- 홈: 히어로 → 인기 3 → 카테고리 칩 + 검색 + 글 카드 → 한마디 → CTA 밴드. 글: 진행률·브레드크럼·3줄 요약·목차·셀프 체크 2개·CTA·관련 글 3.
- SEO: 페이지마다 title·description(50~160자)·canonical·OG/Twitter·글별 OG 이미지, JSON-LD(Article·BreadcrumbList / 홈 WebSite·ItemList),
  sitemap(15 URL)·robots·RSS·llms.txt·404(noindex). JS 없이도 전체 글을 읽을 수 있음. 웹폰트·이미지 CDN 없음(GA4만 바깥 요청).

## 7. 검증 기록

- 2026-12-20 `npm run build` → `npm run validate`: **통과** — 페이지 16개, 오류 0, 경고 0, 글 14편. 새로 빌드한 결과가 커밋된 파일과 같음(줄바꿈만 다름).
- 2026-12-20 운영 확인: 홈·글·sitemap 200, 홈 글 카드 14개, 홈의 팔자고치 링크 18개 모두 `utm_source=gomin_note`.
  `README.md`·`data/`·`package.json`은 운영 주소에서 열리지 않음(404).
- 화면 QA(`npm run screenshot`)는 첫 6편 기준 2026-12-18 기록만 있음(체크 26건 통과). 14편으로는 다시 돌리지 않았습니다.

## 8. 아직 안 해 본 것

1. 실제 폰(인스타·카톡 안 브라우저)에서 고민노트 글 → 팔자고치 → 답까지 가 보기.
2. GA4에 `utm_source=gomin_note` 방문·글별 `utm_content`가 실제로 찍히는지 보기.
3. 구글 서치 콘솔·네이버 서치어드바이저에 sitemap 제출 여부 확인(소유 확인 메타만 저장소에서 확인함).
4. 14편 기준 화면 QA(`npm run screenshot`) 다시 돌리기.
5. 문의 채널(운영자 메일) — 아직 없음, 브랜드 링크만.
