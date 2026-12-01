/** 权限列表项 */
export interface IPermissionItem {
  Id: number;
  Code: string;
  Name: string;
  Module?: string;
  Description?: string;
  IsEnabled: boolean;
}

/** 权限查询参数 */
export interface IPermissionQuery {
  pageIndex?: number;
  pageSize?: number;
  keyword?: string;
  module?: string;
}

/** 创建权限 */
export interface CreatePermissionDto {
  Code: string;
  Name: string;
  Module?: string;
  Description?: string;
  IsEnabled: boolean;
}

/** 修改权限 */
export interface UpdatePermissionDto {
  Code: string;
  Name: string;
  Module?: string;
  Description?: string;
  IsEnabled: boolean;
}


/** 权限关联角色 */
export interface IPermissionRole {
  Id: string;
  Name: string;
  Description?: string;
}

/** 更新权限关联角色 */
export interface UpdatePermissionRoles {
  RoleIds: string[];
}