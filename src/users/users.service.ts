import { HttpException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { SearchUsersDto } from './dto/search-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findUsers(query: SearchUsersDto): Promise<User[]> {
    const users = await this.usersRepository.find({ where: { ...query } });
    return users;
  }

  async getUser(id: number): Promise<User | null> {
    const user = await this.usersRepository.findOne({ where: { id } });

    return user;
  }
  async getOneByEmail(email: string): Promise<User> {
    const user = await this.usersRepository.findOneOrFail({ where: { email } });
    return user;
  }

  async create(createUserDto: CreateUserDto) {
    const userExists = await this.usersRepository.exists({
      where: { email: createUserDto.email },
    });
    if (userExists) {
      throw new HttpException('User already exists', 429);
    }
    const user = await this.usersRepository.save(createUserDto);
    return user;
  }

  findAll() {
    return `This action returns all users`;
  }

  // findOne(id: number) {
  //   return `This action returns a #${id} user`;
  // }

  update(id: string, updateUserDto: UpdateUserDto) {
    console.log(updateUserDto);
    return `This action updates a #${id} user`;
  }

  remove(id: string) {
    return `This action removes a #${id} user`;
  }
}
