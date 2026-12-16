import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  // 빌드 산출물과 서비스워커는 검사하지 않는다. next lint는 이걸 알아서
  // 걸렀지만 Next 15에서 deprecated라 eslint를 직접 돌린다. ignores가
  // 없으면 .next/와 public/sw.js 번들까지 검사해서 오류 수천 개가 나온다.
  {
    ignores: [".next/**", "out/**", "next-env.d.ts", "public/**", "node_modules/**"],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // 래칫. 아래는 실제 React 정합성 문제이고 끌 생각이 없다. 다만 고치면
  // 렌더 동작이 바뀌어서 검증 핀이 생긴 뒤에 손대야 한다. 경고로 내려
  // lint 스크립트의 --max-warnings 상한에 묶어둔다. 늘릴 수는 없고
  // 줄이기만 할 수 있다. 0이 되면 이 블록을 지운다.
  // 현재 4건: set-state-in-effect 3 (ImageFileInput, MenuForm 등), refs 1
  // (+ Sidebar.tsx의 no-img-element 1건까지 합쳐 상한은 5)
  {
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
    },
  },
];

export default eslintConfig;
