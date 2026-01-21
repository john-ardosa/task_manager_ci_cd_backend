import { OmitType } from '@nestjs/mapped-types';
import { User } from 'src/users/entities/user.entity';

export default class ProfileDto extends OmitType(User, ['password']) {}
