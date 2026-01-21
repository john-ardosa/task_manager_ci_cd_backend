import { ApiResponseProperty } from '@nestjs/swagger';
import ProfileDto from './profile.dto';

export default class LoginResponseDto {
  @ApiResponseProperty()
  authToken: string;

  @ApiResponseProperty()
  profile: ProfileDto;
}
