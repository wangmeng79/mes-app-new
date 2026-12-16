/** 拣货单库位分配 */
export interface IPickingOrderLocation {
  Id: number;
  PickingOrderDetailId: number;
  LocationCode: string;
  LocationName: string;
  ItemCode: string;
  ItemName: string;
  Comments: string;
  Quantity: number;
  PickedQty: number;
  LocationId: number;
}

/** 拣货单明细 */
export interface IPickingOrderDetail {
  Id: number;
  DocNum: string;
  ItemCode: string;
  ItemName: string;
  Comments: string;
  RequiredQuantity: number;
  AllocatedQuantity: number;
  UnallocatedQuantity: number;
  PickedQuantity: number;
  RemainingPickQuantity: number;
  PickingOrderLocations: IPickingOrderLocation[];
}

/** 拣货单序列号 */
export interface IPickingOrderSerialNumber {
  SN: string;
  ItemCode: string;
  ItemName: string;
  ProductionDate?: string | null;
  PackingDate?: string | null;
}

export interface IPickingOrderListDto {
  Id: number;
  OrgCode: string;
  CustomerName: string;
  DocStatus: number;
  CreatedOn: string;
  CreatedBy: string;
  LocationType: number;
}

/** 拣货单 */
export interface IPickingOrderItem {
  Id: number;
  OrgCode: string;
  CustomerName: string;
  DocStatus: number;
  CreatedOn: string;
  CreatedBy: string;
  LocationType: number;

  PickingOrderDetails: IPickingOrderDetail[];
  PickingOrderSerialNumbers: IPickingOrderSerialNumber[];
}

/** 拣货单查询参数 */
export interface IPickingOrderQuery {
  Id?: number;
  OrgCode?: string;
  ItemCode?: string;
  ItemName?: string;
  Sn?: string;
  StartDate?: string;
  EndDate?: string;
  PageIndex?: number;
  PageSize?: number;
}

/** 分页查询拣货单响应 */
export interface GetPickingOrdersResponse {
  Success: boolean;
  Message: string;
  TotalCount: number;
  TotalPages: number;
  PickingOrders: IPickingOrderListDto[];
}
