import axios, { endpoints } from "src/lib/axios";

import type {
    CreateEmployeeDto,
  EmployeeDto,
  GetEmployeesRequest,
  GetEmployeesResponse,
  UpdateEmployeeDto
} from "src/types/employee";

// ----------------------------------------------------------------------

/**
 * 分页查询员工
 * GET /api/Employees
 */
export const getEmployees = async (
  params?: GetEmployeesRequest
): Promise<GetEmployeesResponse> => {
  const { data } = await axios.get(endpoints.employees.root, {
    params
  });

  return data;
};

/**
 * 获取员工详情
 * GET /api/Employees/{id}
 */
export const getEmployee = async (id: number): Promise<EmployeeDto> => {
  const { data } = await axios.get(endpoints.employees.detail(id));

  return data;
};


/**
 * 创建员工
 * POST /api/Employees
 */
export const createEmployee = async (
  params: CreateEmployeeDto
): Promise<EmployeeDto> => {
  const { data } = await axios.post(endpoints.employees.root, params);

  return data;
};

/**
 * 修改员工
 * PUT /api/Employees/{id}
 */
export const updateEmployee = async (
  id: number,
  params: UpdateEmployeeDto
): Promise<void> => {
  await axios.put(endpoints.employees.detail(id), params);
};

/**
 * 删除员工
 * DELETE /api/Employees/{id}
 */
export const deleteEmployee = async (id: number): Promise<void> => {
  await axios.delete(endpoints.employees.detail(id));
};
