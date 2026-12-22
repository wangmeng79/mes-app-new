/** 库位库存列表 */
export interface ILocationInventoryItem {
  Id: number;
  OrgCode: string;

  ItemCode: string;
  ItemName: string;

  LocationCode: string;
  LocationName: string;

  Quantity: number;
  AvailableQty: number;
  ReservedQty: number;
}

export interface IInventorySerialNumber {
  Id: number;
  Sn: string;
  ItemCode: string;
  ItemName: string;
  CreatedOn?: string | null;
  PackingDate?: string | null;
}

/** 库位库存查询参数 */
export interface ILocationInventoryQuery {
  pageIndex?: number;
  pageSize?: number;

  orgCode: string;

  locationCode?: string;
  locationName?: string;

  itemCode?: string;
  itemName?: string;
}

/** 后端库位库存分页响应 */
export interface ILocationInventoryResponse {
  Success: boolean;
  Message?: string;
  TotalPages: number;
  TotalCount: number;
  LocationInventories: ILocationInventoryItem[];
}
