import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // tsconfig의 @/* 경로 매핑을 Vite가 직접 읽는다.
  resolve: { tsconfigPaths: true },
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
