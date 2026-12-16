// @ts-check
import eslint from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['node_modules/**', 'dist/**', 'eslint.config.mjs'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: { 'react-hooks': reactHooks },
    languageOptions: {
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // 이 패키지는 React 컴포넌트 라이브러리라 React/JSX 전역이 필요하다.
      'no-undef': 'off',
      // 언더스코어로 시작하는 이름은 의도적으로 쓰지 않는 값이다.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
    },
  },
  // src/tiptap/editor-kit는 tiptap 공식 템플릿에서 가져온 vendored 코드다.
  // 직접 쓴 코드가 아니라서 여기서 고치면 업스트림과 갈라진다.
  // 규칙을 끄지는 않는다. 경고로 내려서 lint 스크립트의 --max-warnings
  // 상한에 묶어두고, 수가 늘어나면 실패하게 한다.
  // 현재 14건 (immutability 3, set-state-in-effect 5, use-memo 1, refs 2,
  // no-control-regex 1, no-useless-escape 2)
  {
    files: ['src/tiptap/editor-kit/**/*.{ts,tsx}'],
    rules: {
      'react-hooks/immutability': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/use-memo': 'warn',
      'react-hooks/refs': 'warn',
      'no-control-regex': 'warn',
      'no-useless-escape': 'warn',
    },
  },
);
