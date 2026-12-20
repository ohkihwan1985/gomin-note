/**
 * 고민노트 — 사이트 공통 설정과 카테고리 정의.
 * 배포 도메인이 정해지면 SITE_ORIGIN 환경변수 또는 이 파일의 origin만 바꾸고 `npm run build` 하면
 * canonical · OpenGraph URL · sitemap.xml · robots.txt · feed.xml · JSON-LD 주소가 한 번에 바뀐다.
 */
export const site = {
  name: '고민노트',
  nameEn: 'GOMIN NOTE',
  tagline: '밤 11시, 연애·이직·타이밍 매거진',
  shortDescription: '밤 11시에 꺼내 보는 20대 초중반 고민 매거진',
  description:
    '잠이 안 오는 밤, 연애·재회·이직·돈·이사·인간관계·번아웃 고민을 현실적으로 풀어보는 고민 매거진. 내 생일로 타이밍을 짚어보는 팔자고치와 함께해요.',
  // 사이트 주소 (끝 슬래시 없이). paljagochi.com 소유 도메인의 서브도메인을 기본값으로 두었다.
  origin: (process.env.SITE_ORIGIN || 'https://gomin.paljagochi.com').replace(/\/+$/, ''),
  locale: 'ko_KR',
  language: 'ko',
  publisher: '고민노트 편집부',
  author: '고민노트 편집부',
  brandUrl: 'https://paljagochi.com',
  // 짧은 면책 문구 (글 하단 · 풋터 공통)
  disclaimer:
    '고민노트의 글과 사주 이야기는 재미와 참고를 위한 내용이에요. 전문적인 의료·법률·재무 상담을 대신하지 않아요. 같은 고민이라도 생일이 다르면 답이 달라져요.',
  healthNote:
    '오래 이어지는 우울감이나 극심한 무기력은 혼자 버티지 않아도 돼요. 자살예방 상담전화 109 · 정신건강 상담전화 1577-0199 · 청소년 상담전화 1388에서 24시간 이야기를 들을 수 있어요.',
  ctaTitle: '생일만 넣으면 내 사주 기준으로 타이밍만 딱 짚어줘요',
  ctaButton: '팔자고치 무료 판정 먼저 보기',
  ctaKicker: '팔자고치 × 고민노트',
  ctaSmall: '생년월일만 입력하면 돼요 · 처음 두 번은 무료, 이후 티켓 1장 1,500원',
};

export const paljagochi = {
  origin: 'https://paljagochi.com',
  /** 팔자고치 상담소 고민 주제 페이지(/q/<id>)와 1:1로 맞물리는 고민 질문 */
  questions: {
    'love-reunion': '헤어진 지 석 달 됐는데, 지금 다시 연락해도 될까?',
    'work-change': '지금 회사 2년 차인데 이직 준비를 지금 시작해도 될까?',
    'money-leak': '아껴 쓰는데도 돈이 자꾸 새. 언제쯤 모이기 시작할까?',
    'move-house': '전세 계약이 끝나서 이사해야 해. 언제 옮기는 게 좋을까?',
    'people-friend': '오래된 친구랑 자꾸 서운한 일이 생겨. 거리를 둬야 할까?',
    'health-burnout': '번아웃이 와서 아무것도 하기 싫어. 언제쯤 회복될까?',
    'love-confess': '두 달째 썸인데 이번 달에 고백해도 될까?',
    'work-quit': '일이 너무 안 맞아서 그만두고 싶어. 언제 나가는 게 좋을까?',
    'health-sleep': '요즘 잠을 늦게 자서 하루 종일 피곤해. 리듬을 어떻게 잡지?',
    'people-family': '엄마랑 진로 문제로 크게 싸웠어. 어떻게 풀어야 할까?',
    'love-new': '연애를 너무 오래 쉬었어. 언제쯤 새 인연이 올까?',
    'money-side': '월급만으론 부족해서 부업을 시작하려는데 지금 괜찮을까?',
    'people-club': '새 동아리에 들어갔는데 아무랑도 못 친해졌어. 언제쯤 편해질까?',
    'health-gym': '헬스를 다시 시작하고 싶은데 이번 달에 끊어도 될까?',
  },
  topicPath: (id) => `/q/${id}`,
  /**
   * 모든 CTA 링크의 단일 출처.
   * paljagochi PR #1의 /ask?q=<id> 흐름 + GA4 UTM(gomin_note / article / <slug>)과 정확히 맞물린다.
   */
  askUrl: (id, slug) =>
    `https://paljagochi.com/ask?q=${encodeURIComponent(id)}&utm_source=gomin_note&utm_medium=article&utm_content=${encodeURIComponent(slug)}`,
};

export const categories = [
  { key: 'love', label: '연애 · 재회', chip: '재회', en: 'LOVE & REUNION' },
  { key: 'work', label: '일 · 이직', chip: '이직', en: 'WORK & CHANGE' },
  { key: 'money', label: '돈 · 재물', chip: '돈', en: 'MONEY & FLOW' },
  { key: 'move', label: '이사 · 이동', chip: '이사', en: 'MOVE & HOME' },
  { key: 'people', label: '친구 · 관계', chip: '친구', en: 'PEOPLE & BOUNDARY' },
  { key: 'health', label: '번아웃 · 컨디션', chip: '번아웃', en: 'REST & ENERGY' },
];

export const categoryByKey = Object.fromEntries(categories.map((c) => [c.key, c]));
