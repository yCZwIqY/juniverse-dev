import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ArrayContains,
  DataSource,
  FindOptionsWhere,
  ILike,
  In,
  Repository,
} from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { Menu } from '../menus/entities/menu.entity';
import { Comment } from './entities/comment.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { FindPostsDto } from './dto/find-posts.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { RedisService } from '../common/redis/redis.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class PostsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Post) private readonly postRepo: Repository<Post>,
    @InjectRepository(Comment)
    private readonly commentRepo: Repository<Comment>,
    @InjectRepository(Menu) private readonly menuRepo: Repository<Menu>,
    private readonly redisService: RedisService,
    private eventEmitter: EventEmitter2,
  ) {}

  private async ensureMenu(menuId: number, children: boolean = false) {
    const menu = await this.menuRepo.findOne({
      where: { id: menuId },
      relations: { children },
    });
    if (!menu) throw new BadRequestException('menuId가 유효하지 않습니다.');
    return menu;
  }

  async create(dto: CreatePostDto) {
    await this.ensureMenu(dto.menuId);

    const post = this.postRepo.create({
      title: dto.title,
      subtitle: dto.subtitle ?? undefined,
      content: dto.content,
      menuId: dto.menuId,
      tags: dto.tags,
      viewCount: 0,
    });

    return await this.postRepo.save(post);
  }

  collectMenuIds(menu: Menu): number[] {
    const ids = [menu.id];

    if (menu.children?.length) {
      for (const child of menu.children) {
        ids.push(...this.collectMenuIds(child));
      }
    }

    return ids;
  }

  /**
   * 키워드(q)와 태그(tag)는 서로 다른 필터다. q는 제목과 본문만 보고,
   * tag는 태그 배열에 정확히 들어 있는지만 본다. 둘 다 오면 AND로 좁힌다.
   *
   * q는 제목 OR 본문이라 where를 배열로 쪼개야 한다. 그래서 메뉴, 공개
   * 여부, 태그를 먼저 base에 모으고 두 갈래에 각각 펼친다. base에 넣어야
   * 두 갈래 모두에 AND로 걸린다.
   */
  async findAll(query: FindPostsDto) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 10, 50);
    const skip = (page - 1) * limit;

    const base: FindOptionsWhere<Post> = {};
    if (query.menuId && String(query.menuId) !== '0') {
      const menu = await this.ensureMenu(query.menuId, true);
      const menuIds = this.collectMenuIds(menu);
      base.menuId = In(menuIds);
    }

    if (!query.showAll) {
      base.status = 'PUBLISH';
    }

    const tag = query.tag?.trim();
    if (tag) {
      base.tags = ArrayContains([tag]);
    }

    const q = query.q?.trim();
    const where: FindOptionsWhere<Post> | FindOptionsWhere<Post>[] = q
      ? [
          { ...base, title: ILike(`%${q}%`) },
          { ...base, content: ILike(`%${q}%`) },
        ]
      : base;

    const [items, total] = await this.postRepo.findAndCount({
      where,
      relations: { menu: true, comments: true },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return { page, limit, total, items };
  }

  async findOne(id: number) {
    const post = await this.postRepo.findOne({
      where: { id },
      relations: { menu: true, comments: true },
      order: { comments: { createdAt: 'ASC' } },
    });

    if (!post) throw new NotFoundException('post not found');

    const prev = await this.postRepo
      .createQueryBuilder('p')
      .select(['p.id', 'p.title', 'p.subtitle', 'p.createdAt'])
      .where('p.createdAt < :createdAt', { createdAt: post.createdAt })
      .andWhere('p.status = :status', { status: 'PUBLISH' })
      .andWhere('p.id != :id', { id: post.id })
      // .andWhere('p.menuId = :menuId', { menuId: post.menu.id })
      .orderBy('p.createdAt', 'DESC')
      .getOne();

    const next = await this.postRepo
      .createQueryBuilder('p')
      .select(['p.id', 'p.title', 'p.subtitle', 'p.createdAt'])
      .where('p.createdAt > :createdAt', { createdAt: post.createdAt })
      .andWhere('p.status = :status', { status: 'PUBLISH' })
      .andWhere('p.id != :id', { id: post.id })
      // .andWhere('p.menuId = :menuId', { menuId: post.menu.id })
      .orderBy('p.createdAt', 'ASC')
      .getOne();

    return {
      ...post,
      prev: prev
        ? { id: prev.id, title: prev.title, subtitle: prev.subtitle }
        : null,
      next: next
        ? { id: next.id, title: next.title, subtitle: next.subtitle }
        : null,
    };
  }

  /**
   * 사이트맵용. 공개된 글 전부를 id와 수정일만 담아 돌려준다.
   *
   * 목록 API로는 이걸 할 수 없다. `limit`이 50에서 잘려서 글이 51개가 되는
   * 순간 사이트맵이 조용히 빠뜨린다. 페이지를 돌려 모으면 되지만 목록
   * 응답은 글 하나에 17KB다. 본문과 댓글까지 딸려 오기 때문이다. 주소
   * 목록을 만들자고 받을 양이 아니다.
   */
  async findAllForSitemap() {
    return await this.postRepo.find({
      select: { id: true, updatedAt: true },
      where: { status: 'PUBLISH' },
      order: { updatedAt: 'DESC' },
    });
  }

  async findRecents() {
    return await this.postRepo.find({
      relations: {
        menu: true,
        comments: true,
      },
      order: {
        createdAt: 'DESC',
      },
      where: {
        status: 'PUBLISH',
      },
      take: 6,
    });
  }

  async update(id: number, dto: UpdatePostDto) {
    const post = await this.postRepo.findOne({
      where: { id },
    });
    if (!post) throw new NotFoundException('post not found');
    if (dto.menuId) await this.ensureMenu(dto.menuId);
    post.tags = dto.tags ?? [];
    if (dto.title !== undefined) post.title = dto.title;
    if (dto.subtitle !== undefined) post.subtitle = dto.subtitle ?? null;
    if (dto.content !== undefined) post.content = dto.content;
    if (dto.menuId !== undefined) post.menuId = dto.menuId;
    if (dto.status !== undefined) post.status = dto.status;

    return await this.postRepo.save(post);
  }

  async remove(id: number) {
    const post = await this.postRepo.findOne({ where: { id } });
    if (!post) throw new NotFoundException('post not found');
    await this.postRepo.delete({ id });
    return { ok: true };
  }

  async increaseViewCount(id: number, viewerKey: string) {
    const dedupeKey = `post:${id}:viewed:${viewerKey}`;
    const isNew = await this.redisService.setIfNotExists(
      dedupeKey,
      '1',
      60 * 60 * 24,
    );
    if (!isNew) return { ok: true, duplicated: true };

    const todayCompact = new Date()
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, '');
    void Promise.allSettled([
      this.redisService.zincrby(`popular:${todayCompact}`, 1, String(id)),
      this.redisService.zincrby(`popular:all`, 1, String(id)),
    ]);

    const result = await this.postRepo.increment({ id }, 'viewCount', 1);
    if (!result.affected) throw new NotFoundException('post not found');
    return { ok: true };
  }

  async addComment(postId: number, dto: CreateCommentDto) {
    const post = await this.postRepo.findOne({ where: { id: postId } });
    if (!post) throw new NotFoundException('post not found');

    const comment = this.commentRepo.create({
      postId,
      content: dto.content,
      authorName: dto.authorName,
      authorId: dto.authorId,
    });

    const result = await this.commentRepo.save(comment);
    this.eventEmitter.emit('comment.alarm', {
      postTitle: post.title,
      comment: result.content,
      createdAt: result.createdAt,
    });
    return result;
  }

  async deleteComment(postId: number, commentId: number) {
    // postId까지 같이 조건 걸어야 다른 글 댓글 삭제 방지
    const result = await this.commentRepo.delete({ id: commentId, postId });
    if (!result.affected) throw new NotFoundException('comment not found');
    return { ok: true };
  }
}
