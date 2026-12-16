/**
 * tiptap 에디터 키트의 공개 입구.
 *
 * 이 디렉토리는 tiptap 공식 템플릿에서 가져온 vendored 코드라 내부
 * 구조가 업스트림을 따라 움직인다. 소비자가 거기까지 들어오면 업스트림
 * 갱신마다 import 경로가 깨진다. 그래서 쓰는 이름만 여기서 다시 내보내고,
 * package.json의 exports가 나머지 경로를 막는다.
 *
 * export *를 쓰지 않는 이유는 두 가지다. 이 파일이 공개 표면의 목록
 * 자체가 되고, ui-primitive/button의 Button처럼 primitives 쪽과 이름이
 * 겹치는 것들이 조용히 섞이지 않는다.
 *
 * 이 키트는 관리자 에디터 전용이다. 읽기 전용 뷰어는 components/viewer,
 * 노드/마크 집합은 components/tiptap을 쓴다.
 */

// 에디터 셸
export { Button } from './ui-primitive/button';
export { Spacer } from './ui-primitive/spacer';
export { Toolbar, ToolbarGroup, ToolbarSeparator } from './ui-primitive/toolbar';
export { Popover, PopoverContent, PopoverTrigger } from './ui-primitive/popover';

// 툴바 컨트롤
export { BlockquoteButton } from './ui/blockquote-button';
export { CodeBlockButton } from './ui/code-block-button';
export {
  ColorHighlightPopover,
  ColorHighlightPopoverButton,
  ColorHighlightPopoverContent,
} from './ui/color-highlight-popover';
export { HeadingDropdownMenu } from './ui/heading-dropdown-menu';
export { LinkButton, LinkContent, LinkPopover } from './ui/link-popover';
export { ListDropdownMenu } from './ui/list-dropdown-menu';
export { MarkButton } from './ui/mark-button';
export { TableContextMenu } from './ui/table-context-menu/table-context-menu';
export { TableDropdownMenu } from './ui/table-dropdown-menu';
export { TextAlignButton } from './ui/text-align-button';
export { UndoRedoButton } from './ui/undo-redo-button';

// 아이콘
export { ArrowLeftIcon } from './icons/arrow-left-icon';
export { HighlighterIcon } from './icons/highlighter-icon';
export { LinkIcon } from './icons/link-icon';

// 노드
export { ImageUploadNode } from './nodes/image-upload-node/image-upload-node-extension';

// 훅과 상수
export { useIsBreakpoint } from './hooks/use-is-breakpoint';
export { useTiptapEditor } from './hooks/use-tiptap-editor';
export { MAX_FILE_SIZE } from './lib/tiptap-editor-utils';
