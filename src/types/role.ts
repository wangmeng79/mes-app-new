/** 角色列表 */
export interface IRoleItem {
  Id: string;
  Name: string;
  Description?: string;
}

/** 角色详情 */
export interface IRoleDetail {
  Id: string;
  Name: string;
  Description?: string;
}

/** 角色权限 */
export interface IRolePermission {
  Id: number;
  Code: string;
  Name: string;
  Module?: string;
  Description?: string;
}

/** 角色查询参数 */
export interface IRoleQuery {
  pageIndex?: number;
  pageSize?: number;
  keyword?: string;
}

/** 创建角色 */
export interface CreateRoleDto {
  Name: string;
  Description?: string;
}

/** 修改角色 */
export interface UpdateRoleDto {
  Name: string;
  Description?: string;
}

/** 更新角色权限 */
export interface UpdateRolePermissionsDto {
  PermissionIds: number[];
}


/** 角色关联用户 */
export interface IRoleUser {
  Id: string;
  UserName: string;
  DisplayName?: string;
}

/** 更新角色用户 */
export interface UpdateRoleUsersDto {
  UserIds: string[];
}