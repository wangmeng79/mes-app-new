import axios, { endpoints } from "src/lib/axios";

import type {
  GetPickingOrdersResponse,
  IPickingOrderItem,
  IPickingOrderQuery
} from "src/types/picking-order";

// ----------------------------------------------------------------------

/**
 * 分页查询拣货单
 * GET /api/PickingOrder/GetPickingOrders
 */
export const getPickingOrders = async (
  params?: IPickingOrderQuery
): Promise<GetPickingOrdersResponse> => {
  const { data } = await axios.get(endpoints.pickingOrders.root, { params });

  return data;
};


export const getPickingOrder = async (id:number): Promise<IPickingOrderItem> => {
  const { data } = await axios.get(endpoints.pickingOrders.detail(id));

  return data;
};


