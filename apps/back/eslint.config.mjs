// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['eslint.config.mjs', 'dist/**', 'coverage/**', 'node_modules/**'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      sourceType: 'commonjs',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
    },
  },
  // 래칫. 아래 규칙들은 실제 타입 안전성 문제이고 끌 생각이 없다.
  // 지금 고치려면 핀 없이 컨트롤러를 뜯어야 해서, 일단 경고로 내려
  // lint 스크립트의 --max-warnings 상한으로 묶어둔다. 수를 늘릴 수는
  // 없고 줄이기만 할 수 있다. 전부 0이 되면 이 블록을 지운다.
  // 현재 분포: main.ts 13, posts.service.ts 3, response.interceptor.ts 1
  // (projects.controller.ts 46건은 변환을 DTO 경계로 옮기면서 사라졌다)
  {
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',
    },
  },
  // 스펙 파일은 mock을 끼우려고 캐스팅을 쓴다. jest.Mock의 mock.calls는
  // any로 나오고, 그건 테스트 더블의 성질이지 프로덕션 타입 구멍이 아니다.
  // 여기서 끄지 않으면 테스트를 쓸수록 위 래칫 수치가 부풀어서 쓸모없어진다.
  {
    files: ['**/*.spec.ts', '**/*.e2e-spec.ts', 'test/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
    },
  },
);
