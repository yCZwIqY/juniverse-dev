import { ValidationPipe } from '@nestjs/common';

import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

/**
 * 프로젝트 폼은 이미지를 같이 보내야 해서 JSON이 아니라 multipart로
 * 온다. 그래서 tags, isToy, sourceCode, imageUrls가 전부 문자열로
 * 도착한다. 그 문자열이 어떤 값으로 바뀌어 서비스에 닿는지가
 * 이 엔드포인트의 실제 계약이다.
 *
 * 변환이 컨트롤러에 있든 DTO에 있든 이 테스트는 그대로여야 한다.
 * main.ts가 거는 것과 같은 ValidationPipe를 태운 뒤 컨트롤러를 부르기
 * 때문에, 계약을 깨지 않는 한 어느 층으로 옮겨도 통과한다.
 */
describe('ProjectsController 멀티파트 필드 변환', () => {
  let controller: ProjectsController;
  let service: { create: jest.Mock; update: jest.Mock };

  // main.ts의 app.useGlobalPipes(new ValidationPipe({ transform: true }))와 같다.
  const pipe = new ValidationPipe({ transform: true });

  const file = (name: string) =>
    ({ originalname: name }) as Express.Multer.File;

  // 변환 대상이 아닌 필수 필드. 각 테스트의 관심사를 가린다.
  const base = {
    title: 't',
    description: 'd',
    content: 'c',
    position: 'p',
    contribution: 'co',
    startDate: '2026-01-01',
    endDate: '2026-02-01',
  };

  const throughPipe = async <T>(
    body: Record<string, unknown>,
    metatype: new () => T,
  ): Promise<T> =>
    (await pipe.transform(body, { type: 'body', metatype })) as T;

  const createWith = async (fields: Record<string, unknown>) => {
    const dto = await throughPipe({ ...base, ...fields }, CreateProjectDto);
    await controller.create([], dto);
    return service.create.mock.calls[0][0] as CreateProjectDto;
  };

  const updateWith = async (fields: Record<string, unknown>) => {
    const dto = await throughPipe(fields, UpdateProjectDto);
    await controller.update('7', [], dto);
    return service.update.mock.calls[0][1] as UpdateProjectDto;
  };

  beforeEach(() => {
    service = { create: jest.fn(), update: jest.fn() };
    controller = new ProjectsController(service as unknown as ProjectsService);
  });

  describe('tags', () => {
    it('JSON 배열 문자열은 배열로 파싱한다', async () => {
      expect((await createWith({ tags: '["nest","next"]' })).tags).toEqual([
        'nest',
        'next',
      ]);
    });

    it('JSON이 아니면 쉼표로 쪼개고 공백을 턴다', async () => {
      expect((await createWith({ tags: 'nest, next ,  ' })).tags).toEqual([
        'nest',
        'next',
      ]);
    });

    it('이미 배열이면 그대로 둔다', async () => {
      expect((await createWith({ tags: ['nest'] })).tags).toEqual(['nest']);
    });

    it('update에서도 같게 동작한다', async () => {
      expect((await updateWith({ tags: 'a,b' })).tags).toEqual(['a', 'b']);
    });
  });

  describe('isToy', () => {
    it("문자열 'true'만 true로 본다", async () => {
      expect((await createWith({ isToy: 'true' })).isToy).toBe(true);
    });

    it('그 밖의 문자열은 false다', async () => {
      expect((await createWith({ isToy: 'false' })).isToy).toBe(false);
      expect((await createWith({ isToy: 'TRUE' })).isToy).toBe(false);
    });

    it('이미 boolean이면 그대로 둔다', async () => {
      expect((await createWith({ isToy: true })).isToy).toBe(true);
    });

    it('update에서도 같게 동작한다', async () => {
      expect((await updateWith({ isToy: 'true' })).isToy).toBe(true);
    });
  });

  describe('sourceCode', () => {
    it('JSON 객체 문자열은 객체로 파싱한다', async () => {
      expect(
        (await createWith({ sourceCode: '{"web":"https://a"}' })).sourceCode,
      ).toEqual({ web: 'https://a' });
    });

    it('파싱에 실패하면 빈 객체로 떨어뜨린다', async () => {
      expect((await createWith({ sourceCode: 'not json' })).sourceCode).toEqual(
        {},
      );
    });

    it('update에서도 같게 동작한다', async () => {
      expect((await updateWith({ sourceCode: 'nope' })).sourceCode).toEqual({});
    });
  });

  describe('imageUrls', () => {
    it('JSON 배열 문자열은 배열로 파싱한다', async () => {
      expect(
        (await createWith({ imageUrls: '["https://a"]' })).imageUrls,
      ).toEqual(['https://a']);
    });

    it('파싱에 실패하면 빈 배열로 떨어뜨린다', async () => {
      expect((await createWith({ imageUrls: 'not json' })).imageUrls).toEqual(
        [],
      );
    });

    it('update에서도 같게 동작한다', async () => {
      expect((await updateWith({ imageUrls: 'nope' })).imageUrls).toEqual([]);
    });
  });

  describe('images', () => {
    it('업로드된 파일을 dto.images에 싣는다', async () => {
      const dto = await throughPipe({ ...base }, CreateProjectDto);
      await controller.create([file('a.png')], dto);
      expect(
        (service.create.mock.calls[0][0] as CreateProjectDto).images,
      ).toEqual([file('a.png')]);
    });

    it('파일이 없으면 빈 배열로 채운다', async () => {
      const dto = await throughPipe({ ...base }, CreateProjectDto);
      await controller.create(
        undefined as unknown as Express.Multer.File[],
        dto,
      );
      expect(
        (service.create.mock.calls[0][0] as CreateProjectDto).images,
      ).toEqual([]);
    });

    it('update에서도 같게 동작한다', async () => {
      const dto = await throughPipe({}, UpdateProjectDto);
      await controller.update(
        '7',
        undefined as unknown as Express.Multer.File[],
        dto,
      );
      expect(
        (service.update.mock.calls[0][1] as UpdateProjectDto).images,
      ).toEqual([]);
    });
  });

  describe('서비스 위임', () => {
    it('update는 경로 id를 숫자로 바꿔 넘긴다', async () => {
      const dto = await throughPipe({}, UpdateProjectDto);
      await controller.update('7', [], dto);
      expect(service.update.mock.calls[0][0]).toBe(7);
    });
  });
});
