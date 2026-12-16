import { Transform } from 'class-transformer';

import { toBoolean, toRecord, toStringList, toUrlList } from './multipart';

export class CreateProjectDto {
  title!: string;
  description!: string;
  content!: string;
  position!: string;
  contribution!: string;
  startDate!: string;
  endDate!: string;

  @Transform(toStringList)
  tags!: string[];

  gitHubUrl?: string;
  demoUrl?: string;

  /** @UploadedFiles()가 컨트롤러에서 직접 채운다. 멀티파트 본문에는 없다. */
  images?: Express.Multer.File[];

  @Transform(toUrlList)
  imageUrls?: string[];

  @Transform(toBoolean)
  isToy!: boolean;

  @Transform(toRecord)
  sourceCode?: Record<string, string>;
}
