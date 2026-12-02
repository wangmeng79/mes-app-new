import axios, { endpoints } from "src/lib/axios";

import type {
  GetWorkSheetsRequest,
  GetWorkSheetsResponse,
  CreateWorkSheetRequest,
  CreateWorkSheetResponse,
  GetWorksheetSummaryRequest,
  GetWorksheetSummaryResponse
} from "src/types/work-sheet";

// ----------------------------------------------------------------------

/**
 * 分页查询工时记录
 * GET /api/worksheets
 */
export const getWorkSheets = async (
  params: GetWorkSheetsRequest
): Promise<GetWorkSheetsResponse> => {
  const { data } = await axios.get<GetWorkSheetsResponse>(
    endpoints.workSheets.root,
    { params }
  );

  return data;
};

/**
 * 创建工时记录
 * POST /api/worksheets
 */
export const createWorkSheet = async (
  params: CreateWorkSheetRequest
): Promise<CreateWorkSheetResponse> => {
  const { data } = await axios.post<CreateWorkSheetResponse>(
    endpoints.workSheets.root,
    params
  );

  return data;
};

/**
 * 查询员工工时汇总
 * GET /api/worksheets/summary
 */
export const getWorksheetSummary = async (
  params: GetWorksheetSummaryRequest
): Promise<GetWorksheetSummaryResponse> => {
  const { data } = await axios.get<GetWorksheetSummaryResponse>(
    endpoints.workSheets.summary,
    { params }
  );

  return data;
};

export const deleteWorkSheet = (id: number) => {
  return axios.delete(`${endpoints.workSheets.root}/${id}`);
};
