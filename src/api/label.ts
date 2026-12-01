import axios, { endpoints } from "src/lib/axios";

import type {
  ILabelItem,
  GetLabelsRequest,
  GetLabelsResponse,
  CreateLabelDto,
  UpdateLabelDto,
} from "src/types/label";

// ----------------------------------------------------------------------

/**
 * 分页查询标签模板
 * GET /api/labels
 */
export const getLabels = async (
  params?: GetLabelsRequest
): Promise<GetLabelsResponse> => {
  const { data } = await axios.get(endpoints.labels.root, {
    params
  });

  return data;
};

/**
 * 获取标签模板详情
 * GET /api/labels/{id}
 */
export const getLabel = async (id: number): Promise<ILabelItem> => {
  const { data } = await axios.get(endpoints.labels.detail(id));

  return data;
};

/**
 * 创建标签模板
 * POST /api/labels
 */
export const createLabel = async (
  params: CreateLabelDto
): Promise<ILabelItem> => {
  const { data } = await axios.post(endpoints.labels.root, params);

  return data;
};

/**
 * 修改标签模板
 * PUT /api/labels/{id}
 */
export const updateLabel = async (
  id: number,
  params: UpdateLabelDto
): Promise<ILabelItem> => {
  const { data } = await axios.put(endpoints.labels.detail(id), params);

  return data;
};

/**
 * 删除标签模板
 * DELETE /api/labels/{id}
 */
export const deleteLabel = async (id: number): Promise<void> => {
  await axios.delete(endpoints.labels.detail(id));
};

