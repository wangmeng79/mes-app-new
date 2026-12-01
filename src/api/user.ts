import axios, { endpoints } from "src/lib/axios";

import type { IPagedResult } from "src/types/common";

import type {
  IUserItem,
  IUserDetail,
  IUserRole,
  IUserQuery,
  CreateUserDto,
  UpdateUserDto,
  UpdateUserRolesDto,
  ResetPasswordDto
} from "src/types/user";

// ----------------------------------------------------------------------

/**
 * 分页查询用户
 * GET /api/users
 */
export const getUsers = async (
  params?: IUserQuery
): Promise<IPagedResult<IUserItem>> => {
  const { data } = await axios.get(endpoints.users.root, {
    params
  });

  return data;
};

/**
 * 获取用户详情
 * GET /api/users/{id}
 */
export const getUser = async (id: string): Promise<IUserDetail> => {
  const { data } = await axios.get(endpoints.users.detail(id));

  return data;
};

/**
 * 创建用户
 * POST /api/users
 */
export const createUser = async (
  params: CreateUserDto
): Promise<IUserDetail> => {
  const { data } = await axios.post(endpoints.users.root, params);

  return data;
};

/**
 * 修改用户基本信息
 * PUT /api/users/{id}
 */
export const updateUser = async (
  id: string,
  params: UpdateUserDto
): Promise<void> => {
  await axios.put(endpoints.users.detail(id), params);
};

/**
 * 删除用户
 * DELETE /api/users/{id}
 */
export const deleteUser = async (id: string): Promise<void> => {
  await axios.delete(endpoints.users.detail(id));
};

/**
 * 获取用户已分配角色
 * GET /api/users/{id}/Roles
 */
export const getUserRoles = async (id: string): Promise<IUserRole[]> => {
  const { data } = await axios.get(endpoints.users.roles(id));

  return data;
};

/**
 * 更新用户角色
 * PUT /api/users/{id}/Roles
 */
export const updateUserRoles = async (
  id: string,
  params: UpdateUserRolesDto
): Promise<void> => {
  await axios.put(endpoints.users.roles(id), params);
};

// 重置用户密码
export const resetUserPassword = (id: string, data: ResetPasswordDto) => {
  return axios.put(`/api/users/${id}/Password`, data);
};

import type {
  IUserOrganization,
  IUserSupplier,
  IUpdateUserOrganizations,
  IUpdateUserSuppliers
} from "src/types/user";

/** 获取用户组织 */
export const getUserOrganizations = async (
  id: string
): Promise<IUserOrganization[]> => {
  const { data } = await axios.get(
    `${endpoints.users.root}/${id}/Organizations`
  );

  return data;
};

/** 更新用户组织 */
export const updateUserOrganizations = (
  id: string,
  params: IUpdateUserOrganizations
) => {
  return axios.put(`${endpoints.users.root}/${id}/Organizations`, params);
};

/** 获取用户供应商 */
export const getUserSuppliers = async (
  id: string
): Promise<IUserSupplier[]> => {
  const { data } = await axios.get(`${endpoints.users.root}/${id}/Suppliers`);

  return data;
};

/** 更新用户供应商 */
export const updateUserSuppliers = (
  id: string,
  params: IUpdateUserSuppliers
) => {
  return axios.put(`${endpoints.users.root}/${id}/Suppliers`, params);
};