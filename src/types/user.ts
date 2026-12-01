/** 用户列表 */
export interface IUserItem {
  Id: string;
  UserName: string;
  DisplayName: string;
}

/** 用户详情 */
export interface IUserDetail {
  Id: string;
  UserName: string;
  DisplayName: string;
}

/** 用户角色 */
export interface IUserRole {
  Id: string;
  Name: string;
  Description?: string;
}

/** 用户查询参数 */
export interface IUserQuery {
  pageIndex?: number;
  pageSize?: number;
  keyword?: string;
}

/** 创建用户 */
export interface CreateUserDto {
  UserName: string;
  DisplayName: string;
  Password: string;
}

/** 修改用户 */
export interface UpdateUserDto {
  UserName: string;
  DisplayName: string;
}

/** 更新用户角色 */
export interface UpdateUserRolesDto {
  RoleIds: string[];
}

export interface ResetPasswordDto {
  NewPassword: string;
}

/** 用户组织 */
export interface IUserOrganization {
  Id: number;
  OrgCode: string;
  OrgName: string;
}

/** 用户供应商 */
export interface IUserSupplier {
  Id: number;
  OrgCode: string;
  SupplierCode: string;
}

/** 更新用户组织 */
export interface IUpdateUserOrganizations {
  OrganizationIds: number[];
}

/** 更新用户供应商 */
export interface IUpdateUserSuppliers {
  Suppliers: {
    OrgCode: string;
    SupplierCode: string;
  }[];
}
