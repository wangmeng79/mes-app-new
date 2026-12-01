export interface IPagedResult<T> {
  Success: boolean;
  Message: string;
  PageIndex: number;
  PageSize: number;
  TotalCount: number;
  TotalPages: number;
  Items: T[];
}
