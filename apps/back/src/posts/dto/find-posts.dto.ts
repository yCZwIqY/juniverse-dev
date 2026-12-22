import { Type, Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min, IsBoolean } from 'class-validator';

export class FindPostsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  menuId?: number;

  // 키워드. 제목과 본문만 본다. 태그는 보지 않는다.
  @IsOptional()
  @IsString()
  q?: string;

  // 태그. 정확히 일치하는 것만 찾는다. 링크로만 만들어지는 값이라 부분 일치가 필요 없다.
  @IsOptional()
  @IsString()
  tag?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  showAll?: boolean;
}
