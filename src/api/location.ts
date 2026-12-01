import axios, { endpoints } from "src/lib/axios";

import type {
  ILocationItem,
  GetLocationsRequest,
  GetLocationsResponse,
  CreateLocationDto,
  UpdateLocationDto
} from "src/types/location";

// ----------------------------------------------------------------------

/**
 * 分页查询库位
 * GET /api/locations
 */
export const getLocations = async (
  params?: GetLocationsRequest
): Promise<GetLocationsResponse> => {
  const { data } = await axios.get(endpoints.locations.root, {
    params
  });

  return data;
};

/**
 * 获取库位详情
 * GET /api/locations/{id}
 */
export const getLocation = async (id: number): Promise<ILocationItem> => {
  const { data } = await axios.get(endpoints.locations.detail(id));

  return data;
};

/**
 * 创建库位
 * POST /api/locations
 */
export const createLocation = async (
  params: CreateLocationDto
): Promise<ILocationItem> => {
  const { data } = await axios.post(endpoints.locations.root, params);

  return data;
};

/**
 * 修改库位
 * PUT /api/locations/{id}
 */
export const updateLocation = async (
  id: number,
  params: UpdateLocationDto
): Promise<ILocationItem> => {
  const { data } = await axios.put(endpoints.locations.detail(id), params);

  return data;
};

/**
 * 删除库位
 * DELETE /api/locations/{id}
 */
export const deleteLocation = async (id: number): Promise<void> => {
  await axios.delete(endpoints.locations.detail(id));
};
