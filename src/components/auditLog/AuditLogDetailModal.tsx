import { useEffect, useState } from "react";

import {
  Alert,
  Descriptions,
  Divider,
  Empty,
  Modal,
  Spin,
  Tag,
  Typography,
  message
} from "antd";

import dayjs from "dayjs";

import { getAuditLog } from "src/api/audit-log";

import type { IAuditLogDetail } from "src/types/auditLog";

import { getErrorMessage } from "src/lib/error";

// ----------------------------------------------------------------------

const { Text, Paragraph } = Typography;

// ----------------------------------------------------------------------

interface AuditLogDetailModalProps {
  open: boolean;
  logId: number | null;
  onClose: () => void;
}

// ----------------------------------------------------------------------

export default function AuditLogDetailModal({
  open,
  logId,
  onClose
}: AuditLogDetailModalProps) {
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<IAuditLogDetail | null>(null);

  useEffect(() => {
    if (!open || !logId) {
      setDetail(null);
      return;
    }

    const fetchDetail = async () => {
      setLoading(true);

      try {
        const result = await getAuditLog(logId);
        setDetail(result);
      } catch (error) {
        message.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };

    void fetchDetail();
  }, [open, logId]);

  return (
    <Modal
      title="审计日志详情"
      open={open}
      onCancel={onClose}
      footer={null}
      width={820}
      destroyOnHidden
    >
      <Spin spinning={loading}>
        {!loading && !detail ? (
          <Empty description="暂无日志详情" />
        ) : detail ? (
          <div>
            <Descriptions bordered size="small" column={{ xs: 1, sm: 2 }}>
              <Descriptions.Item label="用户名">
                {detail.UserName || "-"}
              </Descriptions.Item>

              <Descriptions.Item label="客户端 IP">
                {detail.ClientIpAddress || "-"}
              </Descriptions.Item>

              <Descriptions.Item label="控制器">
                {detail.Controller || "-"}
              </Descriptions.Item>

              <Descriptions.Item label="业务模块">
                {detail.Module || "-"}
              </Descriptions.Item>

              <Descriptions.Item label="操作">
                {detail.Operation || "-"}
              </Descriptions.Item>

              <Descriptions.Item label="请求方式">
                <Tag color="blue">{detail.HttpMethod || "-"}</Tag>
              </Descriptions.Item>

              <Descriptions.Item label="状态码">
                {detail.HttpStatusCode || "-"}
              </Descriptions.Item>

              <Descriptions.Item label="执行耗时">
                {detail.ExecutionDuration} ms
              </Descriptions.Item>

              <Descriptions.Item label="执行时间" span={2}>
                {detail.ExecutionTime
                  ? dayjs(detail.ExecutionTime).format("YYYY-MM-DD HH:mm:ss")
                  : "-"}
              </Descriptions.Item>

              <Descriptions.Item label="请求 URL" span={2}>
                <Text copyable style={{ wordBreak: "break-all" }}>
                  {detail.Url || "-"}
                </Text>
              </Descriptions.Item>
            </Descriptions>

            <Divider>请求参数</Divider>

            <Paragraph
              copyable={!!detail.Parameters}
              style={{
                padding: 12,
                background: "#fafafa",
                borderRadius: 8,
                whiteSpace: "pre-wrap",
                wordBreak: "break-all",
                maxHeight: 220,
                overflow: "auto"
              }}
            >
              {detail.Parameters || "无请求参数"}
            </Paragraph>

            <Divider>异常信息</Divider>

            {detail.Exception ? (
              <Alert
                type="error"
                showIcon
                message="请求执行异常"
                description={
                  <pre
                    style={{
                      margin: 0,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-all",
                      maxHeight: 260,
                      overflow: "auto"
                    }}
                  >
                    {detail.Exception}
                  </pre>
                }
              />
            ) : (
              <Alert
                type="success"
                showIcon
                message="请求执行正常"
                description="没有记录到异常信息。"
              />
            )}
          </div>
        ) : null}
      </Spin>
    </Modal>
  );
}
