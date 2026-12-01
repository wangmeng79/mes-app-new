/** 审计日志列表项 */
export interface IAuditLogListItem {
  Id: number;

  UserName: string;

  ClientIpAddress: string;

  HttpMethod: string;

  Url: string;

  Controller: string;

  Module: string;

  Operation: string;

  HttpStatusCode?: number | null;

  /** 执行时间（北京时间） */
  ExecutionTime: string;

  /** 执行耗时（毫秒） */
  ExecutionDuration: number;

  /** 是否存在异常 */
  HasException: boolean;
}

/** 审计日志详情 */
export interface IAuditLogDetail {
  Id: number;

  UserName: string;

  ClientIpAddress: string;

  HttpMethod: string;

  Url: string;

  Controller: string;

  Module: string;

  Operation: string;

  /** 请求参数 */
  Parameters?: string | null;

  HttpStatusCode?: number | null;

  /** 执行时间（北京时间） */
  ExecutionTime: string;

  /** 执行耗时（毫秒） */
  ExecutionDuration: number;

  /** 异常信息及堆栈 */
  Exception?: string | null;
}

/** 审计日志查询参数 */
export interface IAuditLogQuery {
  UserName?: string;

  Controller?: string;

  Module?: string;

  Operation?: string;

  HttpMethod?: string;

  HttpStatusCode?: number;

  /** 开始时间（北京时间） */
  StartTime?: string;

  /** 结束时间（北京时间） */
  EndTime?: string;

  PageIndex: number;

  PageSize: number;
}

/** 审计日志分页结果 */
export interface IAuditLogPageResult {
  List: IAuditLogListItem[];

  Total: number;

  PageIndex: number;

  PageSize: number;

  TotalPages: number;
}
