import axios from "src/lib/axios";
import type {
  AssemblyOrderQueryDto,
  GetAssemblyOrderResponse
} from "src/types/assembly-order";

/**
 * 查询装配单
 */
export const getAssemblyOrders = async (
  params: AssemblyOrderQueryDto
): Promise<GetAssemblyOrderResponse> => {
  const { data } = await axios.get("api/assemblyOrder", {
    params
  });

  return data;
};
