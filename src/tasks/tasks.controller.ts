import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import SearchTasksDto from './dto/search-tasks.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { AuthenticatedRequest } from 'src/auth/types/express-request.interface';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Request() req: AuthenticatedRequest,
    @Body() createTaskDto: CreateTaskDto,
  ) {
    return this.tasksService.create(req.user.id, createTaskDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async findTasks(
    @Request() req: AuthenticatedRequest,
    @Query()
    query: SearchTasksDto = {
      page: 1,
      perPage: 10,
    },
  ) {
    const result = await this.tasksService.findTasks(req.user.id, query);
    return {
      data: result.tasks,
      meta: result.meta,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getUser(@Request() req: AuthenticatedRequest, @Param('id') id: number) {
    return this.tasksService.getTask(req.user.id, +id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @Request() { user: { id: userId } }: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    return this.tasksService.update(userId, +id, updateTaskDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(
    @Request() { user: { id: userId } }: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.tasksService.remove(userId, +id);
  }
}
