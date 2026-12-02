import { useCallback, useEffect, useState } from "react";

import {
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Input,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message
} from "antd";

import type { TableColumnsType, TablePaginationConfig } from "antd";

import {
  ClockCircleOutlined,
  EyeOutlined,
  ReloadOutlined,
  SearchOutlined,
  FileSearchOutlined,
  ExclamationCircleOutlined
} from "@ant-design/icons";

import dayjs, { type Dayjs } from "dayjs";

import { getAuditLogs } from "src/api/audit-log";

import type { IAuditLogListItem, IAuditLogQuery } from "src/types/auditLog";

import { getErrorMessage } from "src/lib/error";

import AuditLogDetailModal from "src/components/auditLog/audit-log-detail-modal";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------

export default function AuditLogManagement() {
  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [logs, setLogs] = useState<IAuditLogListItem[]>([]);
  const [loading, setLoading] = useState(false);

  // 查询条件
  const [userName, setUserName] = useState("");
  const [controller, setController] = useState("");
  const [module, setModule] = useState("");
  const [operation, setOperation] = useState("");
  const [httpStatusCode, setHttpStatusCode] = useState<number | undefined>();
  const [dateRange, setDateRange] = useState<
    [Dayjs | null, Dayjs | null] | null
  >(null);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 详情
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedLogId, setSelectedLogId] = useState<number | null>(null);

  // ----------------------------------------------------------------------
  // 查询日志
  // ----------------------------------------------------------------------

  const fetchLogs = useCallback(async () => {
    setLoading(true);

    try {
      const params: IAuditLogQuery = {
        UserName: userName.trim() || undefined,
        Controller: controller.trim() || undefined,
        Module: module.trim() || undefined,
        Operation: operation.trim() || undefined,
        HttpStatusCode: httpStatusCode,
        StartTime: dateRange?.[0]
          ? dateRange[0].format("YYYY-MM-DDTHH:mm:ss")
          : undefined,
        EndTime: dateRange?.[1]
          ? dateRange[1].format("YYYY-MM-DDTHH:mm:ss")
          : undefined,
        PageIndex: pageIndex,
        PageSize: pageSize
      };

      const result = await getAuditLogs(params);

      setLogs(result.List || []);
      setTotal(result.Total || 0);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [
    userName,
    controller,
    module,
    operation,
    httpStatusCode,
    dateRange,
    pageIndex,
    pageSize
  ]);

  useEffect(() => {
    void fetchLogs();
  }, [fetchLogs]);

  // ----------------------------------------------------------------------
  // 搜索
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    setPageIndex(1);
    void fetchLogs();
  };

  const resetFilters = () => {
    setUserName("");
    setController("");
    setModule("");
    setOperation("");
    setHttpStatusCode(undefined);
    setDateRange(null);
    setPageIndex(1);
  };

  // ----------------------------------------------------------------------
  // 分页
  // ----------------------------------------------------------------------

  const handleTableChange = (pagination: TablePaginationConfig) => {
    setPageIndex(pagination.current || 1);
    setPageSize(pagination.pageSize || DEFAULT_PAGE_SIZE);
  };

  // ----------------------------------------------------------------------
  // 查看详情
  // ----------------------------------------------------------------------

  const openDetail = (record: IAuditLogListItem) => {
    setSelectedLogId(record.Id);
    setDetailOpen(true);
  };

  // ----------------------------------------------------------------------
  // 表格列
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<IAuditLogListItem> = [
    {
      title: "用户",
      dataIndex: "UserName",
      key: "UserName",
      width: 140,
      render: (value: string) => (
        <Space size={8}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "#e6f4ff",
              color: "#1677ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <FileSearchOutlined />
          </div>
          <Text strong>{value || "-"}</Text>
        </Space>
      )
    },
    {
      title: "客户端 IP",
      dataIndex: "ClientIpAddress",
      key: "ClientIpAddress",
      width: 130,
      render: (value: string) => value || "-"
    },
    {
      title: "模块",
      dataIndex: "Module",
      key: "Module",
      width: 120,
      render: (value: string) => value || "-"
    },
    {
      title: "操作",
      dataIndex: "Operation",
      key: "Operation",
      width: 150,
      render: (value: string) => value || "-"
    },
    {
      title: "请求方式",
      dataIndex: "HttpMethod",
      key: "HttpMethod",
      width: 100,
      render: (value: string) => {
        const colors: Record<string, string> = {
          GET: "blue",
          POST: "green",
          PUT: "orange",
          DELETE: "red"
        };

        return (
          <Tag color={colors[value?.toUpperCase()] || "default"}>
            {value || "-"}
          </Tag>
        );
      }
    },
    {
      title: "状态码",
      dataIndex: "HttpStatusCode",
      key: "HttpStatusCode",
      width: 100,
      render: (value?: number | null) => {
        if (!value) return "-";

        return (
          <Tag color={value >= 200 && value < 300 ? "success" : "error"}>
            {value}
          </Tag>
        );
      }
    },
    {
      title: "执行时间",
      dataIndex: "ExecutionTime",
      key: "ExecutionTime",
      width: 180,
      render: (value: string) => (
        <Space size={6}>
          <ClockCircleOutlined style={{ color: "#8c8c8c" }} />
          <Text>
            {value ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : "-"}
          </Text>
        </Space>
      )
    },
    {
      title: "耗时",
      dataIndex: "ExecutionDuration",
      key: "ExecutionDuration",
      width: 100,
      align: "right",
      render: (value: number) => <Text type="secondary">{value ?? 0} ms</Text>
    },
    {
      title: "异常",
      dataIndex: "HasException",
      key: "HasException",
      width: 90,
      align: "center",
      render: (value: boolean) =>
        value ? (
          <Tag color="error" icon={<ExclamationCircleOutlined />}>
            异常
          </Tag>
        ) : (
          <Tag color="success">正常</Tag>
        )
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      align: "right",
      render: (_, record) => (
        <Button
          type="text"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => openDetail(record)}
        >
          详情
        </Button>
      )
    }
  ];

  // ----------------------------------------------------------------------
  // Render
  // ----------------------------------------------------------------------

  return (
    <div style={{ paddingBottom: 24 }}>
      {/* 页面标题 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 24
        }}
      >
        <Space align="center" size={12}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: "#e6f4ff",
              color: "#1677ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 21
            }}
          >
            <FileSearchOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              审计日志
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              查看系统用户操作记录、请求信息及异常情况
            </Text>
          </div>
        </Space>
      </div>

      {/* 日志列表 */}
      <Card variant="borderless" styles={{ body: { padding: 20 } }}>
        {/* 列表标题 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 20
          }}
        >
          <Title level={5} style={{ margin: 0 }}>
            审计日志列表
          </Title>

          <Button
            type="text"
            size="small"
            icon={<ReloadOutlined />}
            loading={loading}
            onClick={fetchLogs}
          >
            刷新
          </Button>
        </div>

        {/* 搜索区域 */}
        <div
          style={{
            background: "#fafafa",
            border: "1px solid #f0f0f0",
            borderRadius: 8,
            padding: 16,
            marginBottom: 20
          }}
        >
          <Row gutter={[12, 12]}>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Input
                allowClear
                placeholder="用户名"
                value={userName}
                onChange={(e) => {
                  setUserName(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <Input
                allowClear
                placeholder="控制器"
                value={controller}
                onChange={(e) => {
                  setController(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <Input
                allowClear
                placeholder="业务模块"
                value={module}
                onChange={(e) => {
                  setModule(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <Input
                allowClear
                placeholder="操作名称"
                value={operation}
                onChange={(e) => {
                  setOperation(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <Select
                allowClear
                placeholder="HTTP 状态码"
                style={{ width: "100%" }}
                value={httpStatusCode}
                onChange={(value) => {
                  setHttpStatusCode(value);
                  setPageIndex(1);
                }}
                options={[
                  { label: "200 - 成功", value: 200 },
                  { label: "400 - 请求错误", value: 400 },
                  { label: "401 - 未授权", value: 401 },
                  { label: "403 - 禁止访问", value: 403 },
                  { label: "404 - 不存在", value: 404 },
                  { label: "500 - 服务器异常", value: 500 }
                ]}
              />
            </Col>

            <Col xs={24} sm={24} md={16} lg={10}>
              <RangePicker
                showTime
                style={{ width: "100%" }}
                value={dateRange}
                format="YYYY-MM-DD HH:mm:ss"
                placeholder={["开始时间（北京时间）", "结束时间（北京时间）"]}
                onChange={(values) => {
                  setDateRange(values);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} lg={8}>
              <Space>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={handleSearch}
                >
                  查询
                </Button>

                <Button icon={<ReloadOutlined />} onClick={resetFilters}>
                  重置
                </Button>
              </Space>
            </Col>
          </Row>
        </div>

        {/* 日志表格 */}
        <Table<IAuditLogListItem>
          rowKey="Id"
          columns={columns}
          dataSource={logs}
          loading={loading}
          onChange={handleTableChange}
          pagination={{
            current: pageIndex,
            pageSize,
            total,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50, 100],
            showTotal: (count) => `共 ${count} 条`,
            showQuickJumper: true
          }}
          locale={{
            emptyText: <Empty description="暂无审计日志" />
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* 日志详情 */}
      <AuditLogDetailModal
        open={detailOpen}
        logId={selectedLogId}
        onClose={() => {
          setDetailOpen(false);
          setSelectedLogId(null);
        }}
      />
    </div>
  );
}
