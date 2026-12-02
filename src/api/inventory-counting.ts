import axios, { endpoints } from "src/lib/axios";

import type {
  CreateInventoryCountingRequest,
  CreateInventoryCountingResponse,
  GetInventoryCountingsRequest,
  GetInventoryCountingsResponse,
  InventoryCountingDto
} from "src/types/inventory-counting";

// ----------------------------------------------------------------------

/**
 * 分页查询盘点单
 * GET /api/InventoryCounting
 */
export const getInventoryCountings = async (
  params?: GetInventoryCountingsRequest
): Promise<GetInventoryCountingsResponse> => {
  const { data } = await axios.get(endpoints.inventoryCountings.root, {
    params
  });

  return data;
};

/**
 * 获取盘点单详情
 * GET /api/InventoryCounting/{id}
 */
export const getInventoryCounting = async (
  id: number
): Promise<InventoryCountingDto> => {
  const { data } = await axios.get(endpoints.inventoryCountings.detail(id));

  return data;
};

/**
 * 创建盘点单
 * POST /api/InventoryCounting
 */
export const createInventoryCounting = async (
  params: CreateInventoryCountingRequest
): Promise<CreateInventoryCountingResponse> => {
  const { data } = await axios.post(endpoints.inventoryCountings.root, params);

  return data;
};

/**
 * 删除盘点单
 * DELETE /api/InventoryCounting/{id}
 */
export const deleteInventoryCounting = async (id: number): Promise<void> => {
  await axios.delete(endpoints.inventoryCountings.detail(id));
};

/**
 * 审批盘点单
 * POST /api/InventoryCounting/{id}/approve
 */
export const approveInventoryCounting = async (id: number): Promise<void> => {
  await axios.post(endpoints.inventoryCountings.approve(id));
};
