/** 序列号列表项 */
export interface SerialNumberDto {
  Id: number;
  SN: string;
  ItemCode: string;
  ItemName: string;
  SourceDocNo?: string;
  SourceDocLineNo?: string;
  SourceDocType?: string;
  EAN?: string;
  Status: number;
  PackingDate?: string;
  PrintCount?: number;
  CurrentOrgCode?: string;
  CurrentWhsCode?: string;
}

/** 序列号分页查询参数 */
export interface GetSerialNumbersRequest {
  PageIndex: number;
  PageSize: number;
  SN?: string;
  ItemCode?: string;
  ItemName?: string;
  SourceDocNo?: string;
}

/** 序列号分页查询响应 */
export interface GetSerialNumbersResponse {
  TotalCount: number;
  TotalPages: number;
  SerialNumbers: SerialNumberDto[];
}
