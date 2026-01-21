import { BaseSearchDto } from 'src/common/dto/BaseSearchDto';

export class SearchUsersDto extends BaseSearchDto {
  email?: string;
  firstName?: string;
  lastName?: string;
}
