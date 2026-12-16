import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { FindProjectsDto } from './dto/find-projects.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Controller('api/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @UseInterceptors(FilesInterceptor('images', 10))
  create(
    @UploadedFiles() images: Express.Multer.File[],
    @Body() createProjectDto: CreateProjectDto,
  ) {
    // 멀티파트 문자열 변환은 DTO의 @Transform이 한다. 업로드 파일만
    // 본문 바깥에서 오므로 여기서 싣는다.
    createProjectDto.images = images ?? [];
    return this.projectsService.create(createProjectDto);
  }

  @Get()
  findAll(@Query() query: FindProjectsDto) {
    return this.projectsService.findAll(query.isToy);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(+id);
  }

  @Patch(':id')
  @UseInterceptors(FilesInterceptor('images', 10))
  update(
    @Param('id') id: string,
    @UploadedFiles() images: Express.Multer.File[],
    @Body() updateProjectDto: UpdateProjectDto,
  ) {
    updateProjectDto.images = images ?? [];
    return this.projectsService.update(+id, updateProjectDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.projectsService.remove(+id);
  }
}
