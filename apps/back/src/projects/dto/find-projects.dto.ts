import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

export class FindProjectsDto {
  /**
   * 쿼리로 오므로 문자열이다. 'true'만 true로 본다.
   *
   * 값이 아예 없을 때 false로 떨어지면 안 된다. 그러면 isToy=false인
   * 프로젝트만 돌려주게 되는데, 지금 front는 파라미터 없이 호출해서
   * 전부를 기대한다. 없으면 undefined를 그대로 넘겨 조건 자체를 뺀다.
   */
  @IsOptional()
  @Transform(({ value }) =>
    value === undefined ? undefined : value === 'true',
  )
  @IsBoolean()
  isToy?: boolean;
}
