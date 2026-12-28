'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';
import { FormProvider, useController, useForm } from 'react-hook-form';

import type { ProjectData, ProjectFormData } from 'apis';
import { createProject, updateProject } from '@/app/(protected)/_libs/projects';
import { Button, Checkbox, Label } from 'components';
import ContentEditor from '@/app/(protected)/_components/form/ContentEditor';
import ImageFileInput from '@/app/(protected)/_components/form/ImageFileInput';
import TagInput from '@/app/(protected)/_components/form/TagInput';
import TextInput from '@/app/(protected)/_components/form/TextInput';

const DEFAULT_CONTENT = [
  '<h2>프로젝트 소개</h2>',
  '<ul>',
  '<li><strong>개발 배경</strong> — 어떤 불편을 발견했나요?</li>',
  '<li><strong>프로젝트 목표</strong> — 무엇을 개선하고 싶었나요?</li>',
  '<li><strong>주요 사용자</strong> — 누가 어떤 상황에서 사용하나요?</li>',
  '</ul>',
  '<h2>핵심 기능</h2>',
  '<ul>',
  '<li><strong>기능명 1</strong> — 사용자가 할 수 있는 일</li>',
  '<li><strong>기능명 2</strong> — 사용자가 할 수 있는 일</li>',
  '<li><strong>기능명 3</strong> — 사용자가 할 수 있는 일</li>',
  '</ul>',
  '<h2>기술 스택 및 선정 이유</h2>',
  '<table><tbody>',
  '<tr><th>구분</th><th>기술</th><th>선정 이유</th></tr>',
  ...['Frontend', 'Backend', 'Database', 'Infrastructure'].map(
    (category) => `<tr><td>${category}</td><td><p></p></td><td><p></p></td></tr>`,
  ),
  '</tbody></table>',
  '<h2>시스템 아키텍처</h2>',
  '<p>구성도를 첨부하고 주요 요청이 각 시스템을 거쳐 처리되는 과정을 설명합니다.</p>',
  '<h2>주요 구현 및 기여</h2>',
  ...['01', '02'].map(
    (number) =>
      `<p><strong>${number}. 구현 기능명</strong></p>` +
      '<ul><li>구현 목적</li><li>직접 구현한 부분과 구현 방식</li><li>검토한 대안과 선택 이유</li></ul>',
  ),
  '<h2>트러블슈팅</h2>',
  '<p><strong>01. 문제 제목</strong></p>',
  '<ul>',
  '<li><strong>문제 상황</strong> — 어떤 조건에서 문제가 발생했나요?</li>',
  '<li><strong>원인 분석</strong> — 원인을 어떻게 확인했나요?</li>',
  '<li><strong>해결 과정</strong> — 어떤 방법을 시도하고 적용했나요?</li>',
  '<li><strong>해결 결과</strong> — 문제가 해결됐는지 어떻게 검증했나요?</li>',
  '</ul>',
  '<h2>성과 및 개선</h2>',
  '<ul><li>성능 지표의 개선 전후 비교</li><li>사용자 경험 개선</li><li>개발 생산성 및 유지보수성 개선</li></ul>',
  '<h2>회고</h2>',
  '<ul><li>잘한 점</li><li>아쉬운 점</li><li>배운 점</li><li>향후 개선 방향</li></ul>',
].join('');

interface ProjectFormProps {
  initialProject: ProjectData | null;
  id: string;
  isNew: boolean;
}

const ProjectForm = ({ initialProject, id, isNew }: ProjectFormProps) => {
  const router = useRouter();

  const form = useForm<ProjectFormData>({
    defaultValues: initialProject
      ? {
          title: initialProject.title ?? '',
          description: initialProject.description ?? '',
          position: initialProject.position ?? '',
          contribution: initialProject.contribution ?? '',
          content: initialProject.content ?? '',
          startDate: initialProject.startDate ?? '',
          endDate: initialProject.endDate ?? '',
          tags: initialProject.tags ?? [],
          gitHubUrl: initialProject.gitHubUrl ?? '',
          demoUrl: initialProject.demoUrl ?? '',
          images: [],
          isToy: initialProject.isToy ?? false,
          sourceCode: initialProject.sourceCode ?? {},
        }
      : {
          title: '',
          description: '',
          position: '',
          contribution: '',
          content: DEFAULT_CONTENT,
          startDate: '',
          endDate: '',
          tags: [],
          gitHubUrl: '',
          demoUrl: '',
          images: [],
          isToy: false,
          sourceCode: {},
        },
  });

  const [existingImages, setExistingImages] = useState<string[]>(
    initialProject?.imageUrls ?? [],
  );

  const {
    field: { value: isToyValue, onChange: onIsToyChange },
  } = useController({ name: 'isToy', control: form.control });

  const onSubmit = async (data: ProjectFormData) => {
    const payload: ProjectFormData = { ...data, imageUrls: existingImages };
    if (isNew) await createProject(payload);
    else await updateProject(id, payload);
    router.push('/projects');
  };

  return (
    <div className="max-w-[1100px] mx-auto w-full">
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <div className="flex items-center justify-between sticky -top-6 py-2 bg-[var(--color-canvas)] z-10 border-b border-[var(--color-hairline)]">
            <div>
              <div className="eyebrow mb-0.5">{isNew ? 'New Project' : 'Edit Project'}</div>
              <div className="text-xl font-bold text-[var(--color-ink)]">{isNew ? '작성' : '수정'}</div>
            </div>
            <Button variant="default" size="md" type="submit">작성완료</Button>
          </div>

          <div className="glass-card p-6 flex flex-col gap-4">
            <TextInput name="title" label="제목" maxLength={200} />
            <TextInput name="description" label="디스크립션" maxLength={500} />
            <TextInput name="position" label="포지션" maxLength={200} />
            <TextInput name="contribution" label="기여도" maxLength={200} />
            <TextInput name="startDate" label="시작일" maxLength={30} />
            <TextInput name="endDate" label="종료일" maxLength={30} />
            <TextInput name="gitHubUrl" label="GitHub URL" maxLength={500} />
            <TextInput name="demoUrl" label="Demo URL" maxLength={500} />

            <div className="flex items-center gap-3">
              <Checkbox
                id="isToy"
                checked={Boolean(isToyValue)}
                onCheckedChange={(checked) => onIsToyChange(Boolean(checked))}
              />
              <Label htmlFor="isToy">토이 프로젝트</Label>
            </div>

            {existingImages.length > 0 && (
              <div className="flex flex-col gap-2">
                <Label>기존 이미지</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {existingImages.map((url, index) => (
                    <div key={url} className="border border-[var(--color-hairline)] rounded-[var(--radius-sm)] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="existing" className="w-full h-28 object-cover" />
                      <div className="p-2 flex items-center justify-between gap-1">
                        <div className="text-xs text-[var(--muted-foreground)] truncate">{url}</div>
                        <div className="flex gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              setExistingImages((prev) => {
                                if (index === 0) return prev;
                                const next = [...prev];
                                const [item] = next.splice(index, 1);
                                next.splice(index - 1, 0, item);
                                return next;
                              })
                            }
                          >
                            ↑
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              setExistingImages((prev) => {
                                if (index === prev.length - 1) return prev;
                                const next = [...prev];
                                const [item] = next.splice(index, 1);
                                next.splice(index + 1, 0, item);
                                return next;
                              })
                            }
                          >
                            ↓
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => setExistingImages((prev) => prev.filter((_, i) => i !== index))}
                          >
                            ✕
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <ImageFileInput />
            <ContentEditor />
            <TagInput />
          </div>
        </form>
      </FormProvider>
    </div>
  );
};

export default ProjectForm;
