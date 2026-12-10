export interface AssemblyOrderDto {
  Id: number;
  OrgCode: string;
  CreatedOn: string;
  AssemblyOrderDetails: AssemblyOrderDetailDto[];
}

export interface AssemblyOrderDetailDto {
  SerialNumberId: number;
  ItemCode: string;
  ItemName: string;
}

export interface AssemblyOrderQueryDto {
  OrgCode?: string;
  SerialNumberId?: number;
}

export interface GetAssemblyOrderResponse {
  Success: boolean;
  Message: string;
  AssemblyOrders: AssemblyOrderDto[];
}
