import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

/**
 * `@Get(':id')`는 뒤에 오는 모든 고정 경로를 삼킨다. `sitemap`을 그 아래
 * 두면 id가 'sitemap'인 글을 찾으러 가고, 라우트는 조용히 사라진다.
 *
 * 순서는 데코레이터를 선언한 차례가 정하므로 서비스만 불러서는 확인할 수
 * 없다. 실제 Nest 앱을 띄워 HTTP로 때려야 드러난다. 데이터베이스는 필요
 * 없다. 어느 핸들러가 불렸는지만 보면 된다.
 */
describe('PostsController 라우트 순서', () => {
  let app: INestApplication;
  const service = {
    findAllForSitemap: jest
      .fn()
      .mockResolvedValue([{ id: 1, updatedAt: '2026-01-01' }]),
    findRecents: jest.fn().mockResolvedValue([]),
    findOne: jest.fn().mockResolvedValue({ id: 7 }),
    findAll: jest
      .fn()
      .mockResolvedValue({ page: 1, limit: 10, total: 0, items: [] }),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [{ provide: PostsService, useValue: service }],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('/api/posts/sitemap은 사이트맵 핸들러로 간다', async () => {
    await request(app.getHttpServer()).get('/api/posts/sitemap').expect(200);

    expect(service.findAllForSitemap).toHaveBeenCalled();
    expect(service.findOne).not.toHaveBeenCalled();
  });

  it('/api/posts/recent도 가려지지 않는다', async () => {
    await request(app.getHttpServer()).get('/api/posts/recent').expect(200);

    expect(service.findRecents).toHaveBeenCalled();
    expect(service.findOne).not.toHaveBeenCalled();
  });

  it('숫자 id는 그대로 상세 핸들러로 간다', async () => {
    await request(app.getHttpServer()).get('/api/posts/7').expect(200);

    expect(service.findOne).toHaveBeenCalledWith(7);
  });
});
