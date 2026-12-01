import axios, { endpoints } from "src/lib/axios";

import type {
  GetTransactionOrderResponse,
  GetTransactionOrdersResponse,
  ITransactionOrderQuery
} from "src/types/transaction-order";

// ----------------------------------------------------------------------

/**
 * 分页查询交易单据
 * GET /api/TransactionOrder/GetTransactionOrders
 */
export const getTransactionOrders = async (
  params?: ITransactionOrderQuery
): Promise<GetTransactionOrdersResponse> => {
  const { data } = await axios.get(endpoints.transactionOrders.root, {
    params
  });

  return data;
};

export const getTransactionOrder = async (
  id: number
): Promise<GetTransactionOrderResponse> => {
  const { data } = await axios.get(endpoints.transactionOrders.detail(id));

  return data;
};
