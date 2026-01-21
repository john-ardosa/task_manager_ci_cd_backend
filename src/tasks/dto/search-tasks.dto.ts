import { BaseSearchDto } from 'src/common/dto/BaseSearchDto';

export default class SearchTasksDto extends BaseSearchDto {
  title?: string;
  status?: 'pending' | 'done';
}
