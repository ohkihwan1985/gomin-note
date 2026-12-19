/**
 * Playwright 로더 — 이 작업 환경(리눅스 샌드박스)에서는 paljagochi 저장소의 playwright 모듈과
 * 로컬에 푼 Chromium 라이브러리(.pw-libs)를 빌려 쓴다. 일반 PC에서는 `npm i -D playwright`로
 * 설치된 모듈을 그대로 찾는다.
 */
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);

export function loadPlaywright() {
  if (!process.env.PLAYWRIGHT_BROWSERS_PATH) {
    for (const p of [join(homedir(), '.cache/ms-playwright'), '/workspace/.cache/ms-playwright']) {
      if (existsSync(p)) {
        process.env.PLAYWRIGHT_BROWSERS_PATH = p;
        break;
      }
    }
  }
  const libPath = '/workspace/.pw-libs/usr/lib/x86_64-linux-gnu';
  if (existsSync(libPath)) {
    process.env.LD_LIBRARY_PATH = [libPath, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':');
  }
  const candidates = ['playwright', '/workspace/paljagochi/node_modules/playwright'];
  for (const c of candidates) {
    try {
      return require(c);
    } catch {
      /* try next */
    }
  }
  throw new Error('playwright를 찾지 못했어요. `npm i -D playwright && npx playwright install chromium` 후 다시 실행해 주세요.');
}
