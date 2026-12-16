/**
 * 기본 진입점. UI 프리미티브와 cn만 내보낸다.
 *
 * 예전에는 여기서 './tiptap'까지 re-export했다. 그 배럴이
 * viewer/EditorViewer를 다시 내보내고, EditorViewer는 content.scss와
 * prismjs 언어 15종을 사이드이펙트로 import한다. 그래서 Pagination
 * 하나를 가져와도 tiptap 스택 전체와 스타일이 평가됐다.
 *
 * 에디터 쪽은 각자 자기 입구를 쓴다.
 *   components/tiptap      노드와 마크 집합
 *   components/viewer      읽기 전용 뷰어
 *   components/editor-kit  관리자 에디터 UI
 */
export * from './primitives';
export * from './utils/cn';
