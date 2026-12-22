import { ValidationPipe } from '@nestjs/common';
import { ArrayContains, ILike } from 'typeorm';

import { PostsService } from './posts.service';
import { FindPostsDto } from './dto/find-posts.dto';

/**
 * 목록 검색의 계약은 "어떤 글이 걸러져 나오는가"다. 이 서비스가 그걸
 * 정하는 유일한 수단은 저장소에 넘기는 where다. 그래서 where를 외부로
 * 나가는 질의로 보고 검사한다.
 *
 * 키워드(q)와 태그(tag)는 서로 다른 필터다. q는 제목과 본문만 보고,
 * tag는 태그 배열만 본다. 한쪽이 다른 쪽 영역을 넘보면 여기서 깨진다.
 */
describe('PostsService.findAll 검색 필터', () => {
  let service: PostsService;
  let findAndCount: jest.Mock;

  const pipe = new ValidationPipe({ transform: true });

  // 질의 문자열은 전부 string으로 도착한다. 컨트롤러와 같은 파이프를 태워
  // DTO를 만들어야 실제로 서비스에 닿는 값을 검사한 것이 된다.
  const asDto = async (query: Record<string, string>) =>
    (await pipe.transform(query, {
      type: 'query',
      metatype: FindPostsDto,
    })) as FindPostsDto;

  // where만 보면 되므로 저장소 외의 의존성은 쓰이지 않는다.
  const whereOf = async (query: Record<string, string>) => {
    await service.findAll(await asDto(query));
    return findAndCount.mock.calls.at(-1)?.[0].where;
  };

  beforeEach(() => {
    findAndCount = jest.fn().mockResolvedValue([[], 0]);
    service = new PostsService(
      null as never,
      { findAndCount } as never,
      null as never,
      null as never,
      null as never,
      null as never,
    );
  });

  it('키워드는 제목이나 본문에 들어 있으면 걸린다', async () => {
    const where = await whereOf({ q: '테스트' });

    expect(where).toEqual([
      { status: 'PUBLISH', title: ILike('%테스트%') },
      { status: 'PUBLISH', content: ILike('%테스트%') },
    ]);
  });

  it('키워드는 태그를 보지 않는다', async () => {
    const where = await whereOf({ q: 'React' });

    // 태그가 'React'인 글을 키워드로 끌어오던 동작을 막는다.
    expect(JSON.stringify(where)).not.toContain('tags');
  });

  it('태그는 정확히 일치하는 글만 찾는다', async () => {
    const where = await whereOf({ tag: 'React' });

    expect(where).toEqual({
      status: 'PUBLISH',
      tags: ArrayContains(['React']),
    });
  });

  it('태그와 키워드가 함께 오면 둘 다 만족하는 글만 남는다', async () => {
    const where = await whereOf({ tag: 'React', q: '테스트' });

    // 제목 갈래와 본문 갈래 양쪽에 태그 조건이 들어가야 AND가 된다.
    expect(where).toEqual([
      {
        status: 'PUBLISH',
        tags: ArrayContains(['React']),
        title: ILike('%테스트%'),
      },
      {
        status: 'PUBLISH',
        tags: ArrayContains(['React']),
        content: ILike('%테스트%'),
      },
    ]);
  });

  it('빈 문자열과 공백만 있는 값은 필터로 치지 않는다', async () => {
    expect(await whereOf({ q: '   ', tag: '' })).toEqual({
      status: 'PUBLISH',
    });
  });

  it('showAll이 아니면 공개 글만 돌려준다', async () => {
    expect(await whereOf({})).toEqual({ status: 'PUBLISH' });
    expect(await whereOf({ showAll: 'true' })).toEqual({});
  });
});
