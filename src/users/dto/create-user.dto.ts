import { User } from '../entities/user.entity';

export class CreateUserDto implements Omit<User, 'id'> {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}
