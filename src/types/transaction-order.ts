/** 交易单据序列号 */
export interface ITransactionOrderSerialNumber {
  Id: number;
  SN: string;
  ItemCode: string;
  ItemName: string;
}

/** 交易单据明细 */
export interface ITransactionOrderDetail {
  Id: number;
  ItemCode: string;
  ItemName: string;
  Quantity: number;
  SrcDocNo: string;
  SrcDocLineNo: string;
  Description: string;
  CreatedOn?: string | null;
  ModifiedDate?: string | null;
}

/** 交易单据 */
export interface ITransactionOrderItem {
  Id: number;
  OrgCode: string;
  DocNo: string;
  DocType: number;
  WhsCode: string;
  CustomerCode: string;
  CustomerName: string;
  SupplierCode: string;
  SupplierName: string;
  CreateDate?: string | null;
  CreatedBy: string;
  Comments: string;
  AppointmentNo: string;

  TransactionOrderDetails: ITransactionOrderDetail[];
  TransactionOrderSerialNumbers: ITransactionOrderSerialNumber[];
}

/** 交易单据查询参数 */
export interface ITransactionOrderQuery {
  OrgCode?: string;
  DocNo?: string;
  ItemCode?: string;
  SN?: string;
  StartDate?: string;
  EndDate?: string;
  PageIndex?: number;
  PageSize?: number;
}

export interface GetTransactionOrdersResponse {
  Success: boolean;
  Message: string;
  TotalCount: number;
  TotalPages: number;
  TransactionOrders: ITransactionOrderItem[];
}

export interface GetTransactionOrderResponse {
  Success: boolean;
  Message: string;
  TransactionOrder: ITransactionOrderItem;
}
