/** 工时记录列表项 */
export interface IWorkSheetItem {
  Id: number;
  OrgCode: string;
  SerialNumberOperationId: number;
  EmployeeCode: string;
  EmployeeName: string;
  Department?: string;
  OperationCode?: string;
  OperationName?: string;
  Sn?: string;
  ItemCode?: string;
  ItemName?: string;
  ProductionOrderNo?: string;
  WorkingHour: number;
  PieceRate: number;
  CreatedOn?: string;
  ModifiedOn?: string;
}

/** 工时记录分页查询参数 */
export interface GetWorkSheetsRequest {
  PageIndex: number;
  PageSize: number;
  OrgCode: string;
  Sn?:string;
  SerialNumberOperationId?: number;
  EmployeeCode?: string;
  Department?: string;
  StartDate: string;
  EndDate: string;
}

/** 工时记录分页查询响应 */
export interface GetWorkSheetsResponse {
  Success: boolean;
  TotalCount: number;
  TotalPages: number;
  WorkSheets: IWorkSheetItem[];
}

/** 创建工时记录请求 */
export interface CreateWorkSheetRequest {
  OrgCode: string;
  SerialNumberOperationIds: number[];
  EmployeeCode: string;
}

/** 创建工时记录响应 */
export interface CreateWorkSheetResponse {
  Success: boolean;
  WorkSheets: IWorkSheetItem[];
}

/** 员工工时汇总列表项 */
export interface IWorkSheetSummaryItem {
  EmployeeCode: string;
  EmployeeName: string;
  Quantity: number;
  WorkingHour: number;
  PieceRate: number;
}

/** 工时汇总查询参数 */
export interface GetWorksheetSummaryRequest {
  OrgCode?: string;
  EmployeeCode?: string;
  StartDate: string;
  EndDate: string;
}

/** 工时汇总查询响应 */
export interface GetWorksheetSummaryResponse {
  Success: boolean;
  WorksheetSummaries: IWorkSheetSummaryItem[];
}
