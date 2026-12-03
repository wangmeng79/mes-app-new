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

type AuditLogFilters = {
  UserName: string;
  Controller: string;
  Module: string;
  Operation: string;
  HttpStatusCode?: number;
  DateRange: [Dayjs | null, Dayjs | null] | null;
};

const INITIAL_FILTERS: AuditLogFilters = {
  UserName: "",
  Controller: "",
  Module: "",
  Operation: "",
  HttpStatusCode: undefined,
  DateRange: null
};

// ----------------------------------------------------------------------

export default function AuditLogManagement() {
  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [logs, setLogs] = useState<IAuditLogListItem[]>([]);
  const [loading, setLoading] = useState(false);

  // 表单查询条件
  const [filters, setFilters] = useState<AuditLogFilters>({
    ...INITIAL_FILTERS
  });

  // 实际生效的查询条件
  const [queryFilters, setQueryFilters] = useState<AuditLogFilters>({
    ...INITIAL_FILTERS
  });

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 详情
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedLogId, setSelectedLogId] = useState<number | null>(null);

  // ----------------------------------------------------------------------
  // 查询参数
  // ----------------------------------------------------------------------

  const buildQueryParams = useCallback((): IAuditLogQuery => {
    return {
      UserName: queryFilters.UserName.trim() || undefined,
      Controller: queryFilters.Controller.trim() || undefined,
      Module: queryFilters.Module.trim() || undefined,
      Operation: queryFilters.Operation.trim() || undefined,
      HttpStatusCode: queryFilters.HttpStatusCode,

      StartTime: queryFilters.DateRange?.[0]
        ? queryFilters.DateRange[0].format("YYYY-MM-DDTHH:mm:ss")
        : undefined,

      EndTime: queryFilters.DateRange?.[1]
        ? queryFilters.DateRange[1].format("YYYY-MM-DDTHH:mm:ss")
        : undefined,

      PageIndex: pageIndex,
      PageSize: pageSize
    };
  }, [queryFilters, pageIndex, pageSize]);

  // ----------------------------------------------------------------------
  // 查询日志
  // ----------------------------------------------------------------------

  const fetchLogs = useCallback(async () => {
    setLoading(true);

    try {
      const params = buildQueryParams();

      const result = await getAuditLogs(params);

      setLogs(result.List || []);
      setTotal(result.Total || 0);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [buildQueryParams]);

  useEffect(() => {
    void fetchLogs();
  }, [fetchLogs]);

  // ----------------------------------------------------------------------
  // 更新查询条件
  // ----------------------------------------------------------------------

  const updateFilter = <K extends keyof AuditLogFilters>(
    key: K,
    value: AuditLogFilters[K]
  ) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  // ----------------------------------------------------------------------
  // 查询
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    setQueryFilters({ ...filters });
    setPageIndex(1);
  };

  // ----------------------------------------------------------------------
  // 重置
  // ----------------------------------------------------------------------

  const handleReset = () => {
    setFilters({ ...INITIAL_FILTERS });
    setQueryFilters({ ...INITIAL_FILTERS });
    setPageIndex(1);
  };

  // ----------------------------------------------------------------------
  // 刷新
  // ----------------------------------------------------------------------

  const handleRefresh = () => {
    void fetchLogs();
  };

  // ----------------------------------------------------------------------
  // 分页
  // ----------------------------------------------------------------------

  const handleTableChange = (pagination: TablePaginationConfig) => {
    const nextPageSize = pagination.pageSize || DEFAULT_PAGE_SIZE;
    const nextPageIndex = pagination.current || 1;

    if (nextPageSize !== pageSize) {
      setPageSize(nextPageSize);
      setPageIndex(1);
      return;
    }

    setPageIndex(nextPageIndex);
  };

  // ----------------------------------------------------------------------
  // 查看详情
  // ----------------------------------------------------------------------

  const openDetail = (record: IAuditLogListItem) => {
    setSelectedLogId(record.Id);
    setDetailOpen(true);
  };

  const closeDetail = () => {
    setDetailOpen(false);
    setSelectedLogId(null);
  };

  // ----------------------------------------------------------------------
  // 表格列
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<IAuditLogListItem> = [
    {
      title: "用户",
      dataIndex: "UserName",
      key: "UserName",
      width: 160,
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
      width: 140,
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
      {/* ================================================================ */}
      {/* 页面标题 */}
      {/* ================================================================ */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 20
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

      {/* ================================================================ */}
      {/* 查询条件 Card */}
      {/* ================================================================ */}

      <Card
        variant="borderless"
        style={{ marginBottom: 16 }}
        styles={{
          body: {
            padding: 20
          }
        }}
      >
        {/* 查询标题 */}

        <div style={{ marginBottom: 20 }}>
          <Space size={8}>
            <SearchOutlined />

            <Title level={5} style={{ margin: 0 }}>
              审计日志查询
            </Title>
          </Space>
        </div>

        {/* 查询表单 */}

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={{ marginBottom: 6 }}>
              <Text>用户名</Text>
            </div>

            <Input
              allowClear
              placeholder="请输入用户名"
              value={filters.UserName}
              onChange={(e) => updateFilter("UserName", e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>

          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={{ marginBottom: 6 }}>
              <Text>控制器</Text>
            </div>

            <Input
              allowClear
              placeholder="请输入控制器"
              value={filters.Controller}
              onChange={(e) => updateFilter("Controller", e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>

          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={{ marginBottom: 6 }}>
              <Text>业务模块</Text>
            </div>

            <Input
              allowClear
              placeholder="请输入业务模块"
              value={filters.Module}
              onChange={(e) => updateFilter("Module", e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>

          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={{ marginBottom: 6 }}>
              <Text>操作名称</Text>
            </div>

            <Input
              allowClear
              placeholder="请输入操作名称"
              value={filters.Operation}
              onChange={(e) => updateFilter("Operation", e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>

          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={{ marginBottom: 6 }}>
              <Text>HTTP 状态码</Text>
            </div>

            <Select
              allowClear
              placeholder="请选择 HTTP 状态码"
              style={{ width: "100%" }}
              value={filters.HttpStatusCode}
              onChange={(value) => updateFilter("HttpStatusCode", value)}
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
            <div style={{ marginBottom: 6 }}>
              <Text>执行时间</Text>
            </div>

            <RangePicker
              showTime
              style={{ width: "100%" }}
              value={filters.DateRange}
              format="YYYY-MM-DD HH:mm:ss"
              placeholder={["开始时间", "结束时间"]}
              onChange={(values) => updateFilter("DateRange", values)}
            />
          </Col>

          {/* 查询按钮 */}

          <Col xs={24}>
            <Row justify="end">
              <Space>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  loading={loading}
                  onClick={handleSearch}
                >
                  查询
                </Button>

                <Button icon={<ReloadOutlined />} onClick={handleReset}>
                  重置
                </Button>
              </Space>
            </Row>
          </Col>
        </Row>
      </Card>

      {/* ================================================================ */}
      {/* 数据列表 Card */}
      {/* ================================================================ */}

      <Card
        variant="borderless"
        styles={{
          body: {
            padding: 20
          }
        }}
      >
        {/* 列表标题 */}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16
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
            onClick={handleRefresh}
          >
            刷新
          </Button>
        </div>

        {/* 数据表格 */}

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

      {/* ================================================================ */}
      {/* 详情弹窗 */}
      {/* ================================================================ */}

      <AuditLogDetailModal
        open={detailOpen}
        logId={selectedLogId}
        onClose={closeDetail}
      />
    </div>
  );
}
