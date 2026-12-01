/** 员工工序 */
export interface EmployeeOperationDto {
  Id: number;
  OperationCode: string;
  OperationName: string;
}

/** 员工信息 */
export interface EmployeeDto {
  Id: number;
  OrgCode: string;
  Code: string;
  Name: string;
  Department: string;
  EmployeeOperations: EmployeeOperationDto[];
}

/** 员工分页查询参数 */
export interface GetEmployeesRequest {
  PageIndex: number;
  PageSize: number;
  OrgCode?: string;
  Code?: string;
  Name?: string;
  Department?: string;
}

/** 员工分页查询响应 */
export interface GetEmployeesResponse {
  Success: boolean;
  Message: string;
  Employees: EmployeeDto[];
  TotalPages: number;
  TotalCount: number;
}

export interface CreateEmployeeDto {
  OrgCode: string;
  Code: string;
  Name: string;
  Department: string;
  EmployeeOperations: {
    OperationCode: string;
    OperationName: string;
  }[];
}

export interface UpdateEmployeeDto extends CreateEmployeeDto {}