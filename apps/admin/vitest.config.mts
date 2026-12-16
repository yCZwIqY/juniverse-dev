import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    // tsconfig의 baseUrl이 "."이라 bare specifier인 'components'가
    // 워크스페이스 패키지와 로컬 폴더 apps/admin/components 양쪽에
    // 걸린다. Next 번들러는 패키지로 풀고 Vite는 로컬 폴더로 풀어서
    // 같은 import 문이 도구마다 다른 모듈을 가리킨다.
    // 이름 충돌 자체를 없애기 전까지는 여기서 명시적으로 끊는다.
    alias: [
      { find: /^components$/, replacement: here('../../libs/components/src/index.ts') },
      { find: /^components\/(.*)$/, replacement: here('../../libs/components/$1') },
      { find: /^@\/(.*)$/, replacement: here('./$1') },
    ],
  },
  // libs/components 배럴이 tiptap 에디터와 그 SCSS까지 전부 끌고 온다.
  // 테스트에서 스타일은 볼 일이 없으니 PostCSS 설정을 비워 Tailwind
  // 플러그인 로드를 건너뛴다. 배럴이 쪼개지면 이 우회는 필요 없어진다.
  css: { postcss: { plugins: [] } },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['{app,lib,hooks}/**/*.test.{ts,tsx}'],
    setupFiles: ['./vitest.setup.ts'],
  },
});
