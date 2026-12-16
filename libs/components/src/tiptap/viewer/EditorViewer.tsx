'use client';

import '../styles/content.scss';

// prismjs/components/* 는 전역 Prism에 자기 문법을 등록하는 사이드이펙트
// 모듈이다. core를 먼저 평가하지 않으면 ReferenceError: Prism is not
// defined로 죽는다. 예전에는 배럴이 extensions를 먼저 끌어오고 그 안의
// code-block-prism이 core를 import해줘서 우연히 동작했다. 이 파일이
// 단독 진입점이 된 뒤로는 직접 들고 있어야 한다.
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
import { EditorContent, useEditor } from '@tiptap/react';
import { createTiptapContentExtensions } from '../extensions';

export interface EditorViewerProps {
  content: string;
  className?: string;
}

export const EditorViewer = ({ content, className }: EditorViewerProps) => {
  const editor = useEditor({
    extensions: createTiptapContentExtensions(),
    content,
    editable: false,
    immediatelyRender: false,
  });

  return (
    <div className={className} data-editor-viewer>
      <EditorContent editor={editor} />
    </div>
  );
};

export default EditorViewer;
