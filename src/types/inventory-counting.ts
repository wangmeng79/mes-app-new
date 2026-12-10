/** 盘点单明细 */
export interface InventoryCountingDetailDto {
  Id: number;
  ItemCode: string;
  ItemName: string;
  Quantity: number;
}

/** 盘点序列号 */
export interface InventoryCountingSerialNumberDto {
  Id: number;
  SerialNumberId: number;
  SN: string;
  ItemCode: string;
  ItemName: string;
}

/** 盘点单信息 */
export interface InventoryCountingDto {
  Id: number;
  OrgCode: string;
  Location: string;
  CreatedBy: string;
  CreatedDate: string;
  ApprovedBy?: string;
  ApprovedOn?: string;
  InventoryCountingDetails: InventoryCountingDetailDto[];
  InventoryCountingSerialNumbers: InventoryCountingSerialNumberDto[];
}

/** 盘点单分页查询参数 */
export interface GetInventoryCountingsRequest {
  PageIndex: number;
  PageSize: number;
  Id?: number;
  OrgCode?:string;
  ItemCode?: string;
  ItemName?: string;
  Sn?: string;
  StartDate?: string;
  EndDate?: string;
}

/** 盘点单分页查询响应 */
export interface GetInventoryCountingsResponse {
  Success: boolean;
  Message?: string;
  InventoryCountings: InventoryCountingDto[];
  TotalPages: number;
  TotalCount: number;
}

/** 创建盘点单 */
export interface CreateInventoryCountingRequest {
  OrgCode: string;
  Location: string;
  SerialNumbers: string[];
  NeedApprove: boolean;
}

/** 创建盘点单响应 */
export interface CreateInventoryCountingResponse {
  Success: boolean;
  Message?: string;
}
