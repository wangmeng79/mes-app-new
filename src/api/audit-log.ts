import axios, { endpoints } from "src/lib/axios";

import type {
  IAuditLogQuery,
  IAuditLogPageResult,
  IAuditLogDetail
} from "src/types/audit-log";

// ----------------------------------------------------------------------

/**
 * 分页查询审计日志
 * GET /api/audit-logs
 */
export const getAuditLogs = async (
  params?: IAuditLogQuery
): Promise<IAuditLogPageResult> => {
  const { data } = await axios.get(endpoints.auditLogs.root, {
    params
  });

  return data;
};

/**
 * 获取审计日志详情
 * GET /api/audit-logs/{id}
 */
export const getAuditLog = async (id: number): Promise<IAuditLogDetail> => {
  const { data } = await axios.get(endpoints.auditLogs.detail(id));

  return data;
};
