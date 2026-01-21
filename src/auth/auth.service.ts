import { Injectable } from '@nestjs/common';
import { User } from 'src/users/entities/user.entity';
import { UsersService } from 'src/users/users.service';
import { omit } from 'lodash';
import { RegisterUserDto } from './dto/register-user.dto';
import * as bcrypt from 'bcryptjs';
import LoginResponseDto from './dto/login-response.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async hashPassword(password: string): Promise<string> {
    const hashedPassword = await bcrypt.hash(password, 10);
    return hashedPassword;
  }

  async register(payload: RegisterUserDto): Promise<LoginResponseDto> {
    const { password, ...rest } = payload;
    const hashedPassword = await this.hashPassword(password);

    const newUser = await this.usersService.create({
      ...rest,
      password: hashedPassword,
    });

    const { id } = newUser;

    const authToken = this.jwtService.sign(
      { sub: id },
      { secret: this.configService.get<string>('JWT_SECRET') },
    );

    return {
      authToken,
      profile: {
        id,
        lastName: newUser.lastName,
        firstName: newUser.firstName,
        email: newUser.email,
      },
    };
  }

  login(user: User): LoginResponseDto {
    const authToken = this.jwtService.sign({ sub: user.id });
    return {
      authToken,
      profile: user,
    };
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<Omit<User, 'password'> | null> {
    // Logic to validate user credentials
    const user = await this.usersService.getOneByEmail(email);
    const isMatched = await bcrypt.compare(password, user.password);

    if (isMatched) {
      return omit(user, 'password');
    }

    return null;
  }
}
