import axios, { endpoints } from "src/lib/axios";

import type { IPagedResult } from "src/types/common";

import type {
  IRoleItem,
  IRoleDetail,
  IRolePermission,
  IRoleQuery,
  CreateRoleDto,
  UpdateRoleDto,
  UpdateRolePermissionsDto,
  IRoleUser,
  UpdateRoleUsersDto
} from "src/types/role";

// ----------------------------------------------------------------------

/**
 * 分页查询角色
 * GET /api/Roles
 */
export const getRoles = async (
  params?: IRoleQuery
): Promise<IPagedResult<IRoleItem>> => {
  const { data } = await axios.get(endpoints.roles.root, {
    params
  });

  return data;
};

/**
 * 获取角色详情
 * GET /api/Roles/{id}
 */
export const getRole = async (id: string): Promise<IRoleDetail> => {
  const { data } = await axios.get(endpoints.roles.detail(id));

  return data;
};

/**
 * 创建角色
 * POST /api/Roles
 */
export const createRole = async (
  params: CreateRoleDto
): Promise<IRoleDetail> => {
  const { data } = await axios.post(endpoints.roles.root, params);

  return data;
};

/**
 * 修改角色
 * PUT /api/Roles/{id}
 */
export const updateRole = async (
  id: string,
  params: UpdateRoleDto
): Promise<void> => {
  await axios.put(endpoints.roles.detail(id), params);
};

/**
 * 删除角色
 * DELETE /api/Roles/{id}
 */
export const deleteRole = async (id: string): Promise<void> => {
  await axios.delete(endpoints.roles.detail(id));
};

/**
 * 获取角色已分配权限
 * GET /api/Roles/{id}/Permissions
 */
export const getRolePermissions = async (
  id: string
): Promise<IRolePermission[]> => {
  const { data } = await axios.get(endpoints.roles.permissions(id));

  return data;
};

/**
 * 更新角色权限
 * PUT /api/Roles/{id}/Permissions
 */
export const updateRolePermissions = async (
  id: string,
  params: UpdateRolePermissionsDto
): Promise<void> => {
  await axios.put(endpoints.roles.permissions(id), params);
};
/**
 * 获取角色已分配用户
 * GET /api/Roles/{id}/Users
 */
export const getRoleUsers = async (
  id: string
): Promise<IRoleUser[]> => {
  const { data } = await axios.get(endpoints.roles.users(id));

  return data;
};

/**
 * 更新角色用户
 * PUT /api/Roles/{id}/Users
 */
export const updateRoleUsers = async (
  id: string,
  params: UpdateRoleUsersDto
): Promise<void> => {
  await axios.put(endpoints.roles.users(id), params);
};