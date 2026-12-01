import axios, { endpoints } from "src/lib/axios";
import type { IPagedResult } from "src/types/common";

import type {
  IPermissionQuery,
  CreatePermissionDto,
  UpdatePermissionDto,
  IPermissionItem,
  IPermissionRole,
  UpdatePermissionRoles
} from "src/types/permission";

// ----------------------------------------------------------------------

/**
 * 分页查询权限
 * GET /api/Permissions
 */
export const getPermissions = async (
  params?: IPermissionQuery
): Promise<IPagedResult<IPermissionItem>> => {
  const { data } = await axios.get(endpoints.permissions.root, {
    params
  });

  return data;
};

/**
 * 获取权限详情
 * GET /api/Permissions/{id}
 */
export const getPermission = async (id: number): Promise<IPermissionItem> => {
  const { data } = await axios.get(endpoints.permissions.detail(id));

  return data;
};

/**
 * 创建权限
 * POST /api/Permissions
 */
export const createPermission = async (
  params: CreatePermissionDto
): Promise<IPermissionItem> => {
  const { data } = await axios.post(endpoints.permissions.root, params);

  return data;
};

/**
 * 修改权限
 * PUT /api/Permissions/{id}
 */
export const updatePermission = async (
  id: number,
  params: UpdatePermissionDto
): Promise<void> => {
  await axios.put(endpoints.permissions.detail(id), params);
};

/**
 * 删除权限
 * DELETE /api/Permissions/{id}
 */
export const deletePermission = async (id: number): Promise<void> => {
  await axios.delete(endpoints.permissions.detail(id));
};

/** 获取权限关联角色 */
export const getPermissionRoles = async (
  permissionId: number
): Promise<IPermissionRole[]> => {
  const { data } = await axios.get(
    `${endpoints.permissions.root}/${permissionId}/roles`
  );
  return data;
};

/** 更新权限关联角色 */
export const updatePermissionRoles = async (
  permissionId: number,
  params: UpdatePermissionRoles
) => {
  const { data } = await axios.put(
    `${endpoints.permissions.root}/${permissionId}/roles`,
    params
  );

  return data;
};
