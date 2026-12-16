'use client';

import { useEffect, useState } from 'react';
import { EditorContent, EditorContext, useEditor } from '@tiptap/react';

// 노드와 마크 집합은 front 뷰어와 공유한다. 여기서 쓴 표(table), 정렬,
// 하이라이트가 사용자 화면에서도 똑같이 렌더되는 근거다.
import { createTiptapContentExtensions } from 'components/tiptap';
import { Selection } from '@tiptap/extensions';

import {
  ArrowLeftIcon,
  BlockquoteButton,
  Button,
  CodeBlockButton,
  ColorHighlightPopover,
  ColorHighlightPopoverButton,
  ColorHighlightPopoverContent,
  HeadingDropdownMenu,
  HighlighterIcon,
  ImageUploadNode,
  LinkButton,
  LinkContent,
  LinkIcon,
  LinkPopover,
  ListDropdownMenu,
  MarkButton,
  MAX_FILE_SIZE,
  Spacer,
  TableContextMenu,
  TableDropdownMenu,
  TextAlignButton,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  UndoRedoButton,
  useIsBreakpoint,
} from 'components/editor-kit';

import { ImageTools } from './image-tools';
import { handleImageUpload } from '@/lib/tiptap-image-upload';

// --- Styles ---
import 'components/styles/content.scss';
import './simple-editor.scss';

// prismjs/components/* 는 전역 Prism에 등록하는 사이드이펙트 모듈이라
// core를 먼저 평가해야 한다. 위 import들이 간접적으로 끌어오긴 하지만
// 순서에 기대지 않도록 직접 들고 있는다.
import 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-kotlin';
import 'prismjs/components/prism-rust';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-dart';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-docker';
import 'prismjs/components/prism-gradle';

const MainToolbarContent = ({
  onHighlighterClick,
  onLinkClick,
  isMobile,
  postId,
}: {
  onHighlighterClick: () => void;
  onLinkClick: () => void;
  isMobile: boolean;
  postId: string;
}) => {
  return (
    <>
      <Spacer />

      <ToolbarGroup>
        <UndoRedoButton action="undo" />
        <UndoRedoButton action="redo" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <HeadingDropdownMenu levels={[1, 2, 3, 4]} portal={isMobile} />
        <ListDropdownMenu types={['bulletList', 'orderedList', 'taskList']} portal={isMobile} />
        <BlockquoteButton />
        <CodeBlockButton />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="bold" />
        <MarkButton type="italic" />
        <MarkButton type="strike" />
        <MarkButton type="code" />
        <MarkButton type="underline" />
        {!isMobile ? <ColorHighlightPopover /> : <ColorHighlightPopoverButton onClick={onHighlighterClick} />}
        {!isMobile ? <LinkPopover /> : <LinkButton onClick={onLinkClick} />}
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="superscript" />
        <MarkButton type="subscript" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <TextAlignButton align="left" />
        <TextAlignButton align="center" />
        <TextAlignButton align="right" />
        <TextAlignButton align="justify" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <TableDropdownMenu portal />
        <ImageTools postId={postId} />
      </ToolbarGroup>

      <Spacer />

      {isMobile && <ToolbarSeparator />}

      <ToolbarGroup>
      </ToolbarGroup>
    </>
  );
};

const MobileToolbarContent = ({ type, onBack }: { type: 'highlighter' | 'link'; onBack: () => void }) => (
  <>
    <ToolbarGroup>
      <Button type={'button'} data-style="ghost" onClick={onBack}>
        <ArrowLeftIcon className="tiptap-button-icon" />
        {type === 'highlighter' ? <HighlighterIcon className="tiptap-button-icon" /> : <LinkIcon className="tiptap-button-icon" />}
      </Button>
    </ToolbarGroup>

    <ToolbarSeparator />

    {type === 'highlighter' ? <ColorHighlightPopoverContent /> : <LinkContent />}
  </>
);

interface SimpleEditorProps {
  value: string;
  onChange: (value: string) => void;
  postId: string;
}

export function SimpleEditor({ value, onChange, postId }: SimpleEditorProps) {
  const isMobile = useIsBreakpoint();
  const [mobileView, setMobileView] = useState<'main' | 'highlighter' | 'link'>('main');

  const editor = useEditor({
    immediatelyRender: false,
    editorProps: {
      attributes: {
        autocomplete: 'off',
        autocorrect: 'off',
        autocapitalize: 'off',
        'aria-label': 'Main content area, start typing to enter text.',
        class: 'simple-editor',
      },
    },
    extensions: [
      ...createTiptapContentExtensions(),
      Selection,
      ImageUploadNode.configure({
        accept: 'image/*',
        maxSize: MAX_FILE_SIZE,
        limit: 1,
        upload: (file) => handleImageUpload(postId, file),
        onError: (error) => console.error('Upload failed:', error),
      }),
    ],
    content: value,
    onUpdate({ editor }) {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;

    const current = editor.getHTML();

    if (current === value) return;

    editor.commands.setContent(value || '');
  }, [editor, value]);


  useEffect(() => {
    if (!isMobile && mobileView !== 'main') {
      setMobileView('main');
    }
  }, [isMobile, mobileView]);

  return (
    <EditorContext.Provider value={{ editor }}>
      <Toolbar>
        {mobileView === 'main' ? (
          <MainToolbarContent
            onHighlighterClick={() => setMobileView('highlighter')}
            onLinkClick={() => setMobileView('link')}
            isMobile={isMobile}
            postId={postId}
          />
        ) : (
          <MobileToolbarContent type={mobileView === 'highlighter' ? 'highlighter' : 'link'} onBack={() => setMobileView('main')} />
        )}
      </Toolbar>

      <EditorContent editor={editor} role="presentation" className="simple-editor-content" />
      <TableContextMenu editor={editor} />
    </EditorContext.Provider>
  );
}
