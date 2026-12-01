import axios, { endpoints } from "src/lib/axios";

import type {
  GetSerialNumbersRequest,
  GetSerialNumbersResponse
} from "src/types/serial-number";

// ----------------------------------------------------------------------

/**
 * 分页查询序列号
 * GET /api/SerialNumber/Paged
 */
export const getSerialNumbers = async (
  params: GetSerialNumbersRequest
): Promise<GetSerialNumbersResponse> => {
  const { data } = await axios.get(endpoints.serialNumbers.paged, {
    params
  });

  return data;
};
