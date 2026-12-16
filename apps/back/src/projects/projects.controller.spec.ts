import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

/**
 * 멀티파트 요청에서는 모든 필드가 문자열로 도착한다. 컨트롤러가 그걸
 * 어떤 모양으로 바꿔 서비스에 넘기는지가 이 엔드포인트의 실제 계약이고,
 * 지금은 그 변환이 create/update에 그대로 두 번 복사돼 있다.
 *
 * 이 테스트는 현재 동작을 있는 그대로 고정한다. 변환을 DTO 경계로 옮기든
 * 중복을 걷어내든, 서비스가 받는 값이 달라지면 여기서 깨져야 한다.
 */
describe('ProjectsController 멀티파트 필드 변환', () => {
  let controller: ProjectsController;
  let service: { create: jest.Mock; update: jest.Mock };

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

  const createWith = (fields: Record<string, unknown>) => {
    const dto = { ...base, ...fields } as unknown as CreateProjectDto;
    void controller.create([], dto);
    return service.create.mock.calls[0][0] as CreateProjectDto;
  };

  const updateWith = (fields: Record<string, unknown>) => {
    const dto = { ...fields } as unknown as UpdateProjectDto;
    void controller.update('7', [], dto);
    return service.update.mock.calls[0][1] as UpdateProjectDto;
  };

  beforeEach(() => {
    service = { create: jest.fn(), update: jest.fn() };
    controller = new ProjectsController(service as unknown as ProjectsService);
  });

  describe('tags', () => {
    it('JSON 배열 문자열은 배열로 파싱한다', () => {
      expect(createWith({ tags: '["nest","next"]' }).tags).toEqual([
        'nest',
        'next',
      ]);
    });

    it('JSON이 아니면 쉼표로 쪼개고 공백을 턴다', () => {
      expect(createWith({ tags: 'nest, next ,  ' }).tags).toEqual([
        'nest',
        'next',
      ]);
    });

    it('이미 배열이면 그대로 둔다', () => {
      expect(createWith({ tags: ['nest'] }).tags).toEqual(['nest']);
    });

    it('update에서도 같게 동작한다', () => {
      expect(updateWith({ tags: 'a,b' }).tags).toEqual(['a', 'b']);
    });
  });

  describe('isToy', () => {
    it("문자열 'true'만 true로 본다", () => {
      expect(createWith({ isToy: 'true' }).isToy).toBe(true);
    });

    it('그 밖의 문자열은 false다', () => {
      expect(createWith({ isToy: 'false' }).isToy).toBe(false);
      expect(createWith({ isToy: 'TRUE' }).isToy).toBe(false);
    });

    it('이미 boolean이면 그대로 둔다', () => {
      expect(createWith({ isToy: true }).isToy).toBe(true);
    });

    it('update에서도 같게 동작한다', () => {
      expect(updateWith({ isToy: 'true' }).isToy).toBe(true);
    });
  });

  describe('sourceCode', () => {
    it('JSON 객체 문자열은 객체로 파싱한다', () => {
      expect(
        createWith({ sourceCode: '{"web":"https://a"}' }).sourceCode,
      ).toEqual({
        web: 'https://a',
      });
    });

    it('파싱에 실패하면 빈 객체로 떨어뜨린다', () => {
      expect(createWith({ sourceCode: 'not json' }).sourceCode).toEqual({});
    });

    it('update에서도 같게 동작한다', () => {
      expect(updateWith({ sourceCode: 'nope' }).sourceCode).toEqual({});
    });
  });

  describe('imageUrls', () => {
    it('JSON 배열 문자열은 배열로 파싱한다', () => {
      expect(createWith({ imageUrls: '["https://a"]' }).imageUrls).toEqual([
        'https://a',
      ]);
    });

    it('파싱에 실패하면 빈 배열로 떨어뜨린다', () => {
      expect(createWith({ imageUrls: 'not json' }).imageUrls).toEqual([]);
    });

    it('update에서도 같게 동작한다', () => {
      expect(updateWith({ imageUrls: 'nope' }).imageUrls).toEqual([]);
    });
  });

  describe('images', () => {
    it('업로드된 파일을 dto.images에 싣는다', () => {
      const dto = { ...base } as unknown as CreateProjectDto;
      void controller.create([file('a.png')], dto);
      expect(
        (service.create.mock.calls[0][0] as CreateProjectDto).images,
      ).toEqual([file('a.png')]);
    });

    it('파일이 없으면 빈 배열로 채운다', () => {
      const dto = { ...base } as unknown as CreateProjectDto;
      void controller.create(
        undefined as unknown as Express.Multer.File[],
        dto,
      );
      expect(
        (service.create.mock.calls[0][0] as CreateProjectDto).images,
      ).toEqual([]);
    });

    it('update에서도 같게 동작한다', () => {
      void controller.update(
        '7',
        undefined as unknown as Express.Multer.File[],
        {},
      );
      expect(
        (service.update.mock.calls[0][1] as UpdateProjectDto).images,
      ).toEqual([]);
    });
  });

  describe('서비스 위임', () => {
    it('update는 경로 id를 숫자로 바꿔 넘긴다', () => {
      void controller.update('7', [], {});
      expect(service.update.mock.calls[0][0]).toBe(7);
    });
  });
});
