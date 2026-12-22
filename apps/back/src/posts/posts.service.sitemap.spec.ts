import { ValidationPipe } from '@nestjs/common';

import { PostsService } from './posts.service';
import { FindPostsDto } from './dto/find-posts.dto';

/**
 * 사이트맵은 공개된 글을 하나도 빠뜨리면 안 된다.
 *
 * 목록 API는 그 일을 할 수 없다. `limit`이 50에서 잘리기 때문이다. 그래서
 * 전용 조회를 따로 뒀다. 여기서는 두 가지를 같이 못 박는다. 목록에는 상한이
 * 있다는 것과, 사이트맵 조회에는 없다는 것.
 */
describe('PostsService 사이트맵 조회', () => {
  let service: PostsService;
  let find: jest.Mock;
  let findAndCount: jest.Mock;

  const pipe = new ValidationPipe({ transform: true });

  beforeEach(() => {
    find = jest.fn().mockResolvedValue([]);
    findAndCount = jest.fn().mockResolvedValue([[], 0]);
    service = new PostsService(
      null as never,
      { find, findAndCount } as never,
      null as never,
      null as never,
      null as never,
      null as never,
    );
  });

  it('목록 API는 아무리 크게 요청해도 50개에서 자른다', async () => {
    const dto = (await pipe.transform(
      { limit: '1000' },
      { type: 'query', metatype: FindPostsDto },
    )) as FindPostsDto;

    await service.findAll(dto);

    // 이 상한이 사라지면 전용 조회를 둔 이유도 사라진다.
    expect(findAndCount.mock.calls[0][0].take).toBe(50);
  });

  it('사이트맵 조회에는 개수 상한이 없다', async () => {
    await service.findAllForSitemap();

    const options = find.mock.calls[0][0];
    expect(options.take).toBeUndefined();
    expect(options.skip).toBeUndefined();
  });

  it('사이트맵 조회는 공개된 글만 담는다', async () => {
    await service.findAllForSitemap();

    expect(find.mock.calls[0][0].where).toEqual({ status: 'PUBLISH' });
  });

  it('사이트맵 조회는 주소와 수정일에 필요한 열만 읽는다', async () => {
    await service.findAllForSitemap();

    // 본문과 댓글까지 끌어오면 글 하나에 17KB다. 주소 목록을 만들자고 받을 양이 아니다.
    expect(find.mock.calls[0][0].select).toEqual({ id: true, updatedAt: true });
    expect(find.mock.calls[0][0].relations).toBeUndefined();
  });
});
