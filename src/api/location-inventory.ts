import axios from "src/lib/axios";


import type {
  ILocationInventoryQuery,
  ILocationInventoryResponse
} from "src/types/location-inventory";

// ----------------------------------------------------------------------

/**
 * 分页查询库位库存
 * GET /api/locationinventory/paged
 */
export const getLocationInventories = async (
  params?: ILocationInventoryQuery
): Promise<ILocationInventoryResponse> => {
  const { data } = await axios.get("/api/locationinventory/paged", {
    params
  });

  return data;
};
