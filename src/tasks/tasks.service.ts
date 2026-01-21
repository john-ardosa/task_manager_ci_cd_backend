import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from './entities/task.entity';
import { Repository } from 'typeorm';
import SearchTasksDto from './dto/search-tasks.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
  ) {}

  async create(userId: number, createTaskDto: CreateTaskDto) {
    const task = await this.taskRepository.save({
      ...createTaskDto,
      user: { id: userId },
      status: 'pending',
    });
    return task;
  }

  async getTask(userId: number, id: number) {
    const task = await this.taskRepository.findOne({
      where: { id, user: { id: userId } },
    });

    return task;
  }

  async findTasks(userId: number, query: SearchTasksDto) {
    const tasks = await this.taskRepository.find({
      where: { user: { id: userId }, ...query },
    });

    const tasksCount = await this.taskRepository.count({
      where: { user: { id: userId }, ...query },
    });
    return {
      tasks,
      meta: {
        page: query.page ?? 1,
        perPage: query.perPage ?? 10,
        totalPages: tasksCount / (query?.perPage ?? 10) || 1,
      },
    };
  }

  async update(userId: number, id: number, updateTaskDto: UpdateTaskDto) {
    const updatedTask = await this.taskRepository.save({
      id,
      user: { id: userId },
      ...updateTaskDto,
    });
    return updatedTask;
  }

  async remove(userId: number, id: number) {
    try {
      await this.taskRepository.delete({ user: { id: userId }, id });
      return {
        statusCode: HttpStatus.OK,
        message: 'Task Deleted',
      };
    } catch {
      throw new HttpException(
        'Error occurred while deleting task',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
    return;
  }
}
