import { useCallback, useEffect, useState } from "react";

import {
  Button,
  Card,
  Col,
  Empty,
  Input,
  Row,
  Space,
  Table,
  Tag,
  Typography
} from "antd";

import type { TableColumnsType, TablePaginationConfig } from "antd";

import {
  BarcodeOutlined,
  ReloadOutlined,
  SearchOutlined
} from "@ant-design/icons";

import { getSerialNumbers } from "src/api/serial-number";

import { getErrorMessage } from "src/lib/error";

import type {
  SerialNumberDto,
  GetSerialNumbersRequest
} from "src/types/serial-number";
import message from "antd/lib/message";
import { renderBillTypeTag } from "src/constants/bill-type";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------
// 查询条件
// ----------------------------------------------------------------------

interface SerialNumberFilters {
  ItemCode: string;
  ItemName: string;
  SN: string;
  SourceDocNo: string;
}

const INITIAL_FILTERS: SerialNumberFilters = {
  ItemCode: "",
  ItemName: "",
  SN: "",
  SourceDocNo: ""
};

// ----------------------------------------------------------------------
// 状态
// ----------------------------------------------------------------------

const SERIAL_NUMBER_STATUS: Record<number, { text: string; color: string }> = {
  0: { text: "未入库", color: "default" },
  1: { text: "在库", color: "success" },
  2: { text: "已出库", color: "processing" }
};

// ----------------------------------------------------------------------

export default function SerialNumberManagement() {
  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [serialNumbers, setSerialNumbers] = useState<SerialNumberDto[]>([]);

  const [loading, setLoading] = useState(false);

  // 查询表单
  const [filters, setFilters] = useState<SerialNumberFilters>(INITIAL_FILTERS);

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] =
    useState<SerialNumberFilters>(INITIAL_FILTERS);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // ----------------------------------------------------------------------
  // 查询序列号
  // ----------------------------------------------------------------------

  const fetchSerialNumbers = useCallback(async () => {
    setLoading(true);

    try {
      const params: GetSerialNumbersRequest = {
        PageIndex: pageIndex,
        PageSize: pageSize,
        ItemCode: queryFilters.ItemCode.trim() || undefined,
        ItemName: queryFilters.ItemName.trim() || undefined,
        SN: queryFilters.SN.trim() || undefined,
        SourceDocNo: queryFilters.SourceDocNo.trim() || undefined
      };

      const result = await getSerialNumbers(params);

      setSerialNumbers(result.SerialNumbers || []);
      setTotal(result.TotalCount);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [pageIndex, pageSize, queryFilters]);

  useEffect(() => {
    fetchSerialNumbers();
  }, [fetchSerialNumbers]);

  // ----------------------------------------------------------------------
  // 修改查询条件
  // ----------------------------------------------------------------------

  const handleFilterChange = (
    field: keyof SerialNumberFilters,
    value: string
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  // ----------------------------------------------------------------------
  // 查询
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    setPageIndex(1);
    setQueryFilters({ ...filters });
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
  // 分页
  // ----------------------------------------------------------------------

  const handleTableChange = (pagination: TablePaginationConfig) => {
    setPageIndex(pagination.current || 1);
    setPageSize(pagination.pageSize || DEFAULT_PAGE_SIZE);
  };

  // ----------------------------------------------------------------------
  // 表格列
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<SerialNumberDto> = [
    {
      title: "序列号",
      dataIndex: "SN",
      key: "SN",
      width: 190,
      fixed: "left",
      render: (value: string) => (
        <Text strong copyable>
          {value}
        </Text>
      )
    },
    {
      title: "产品编码",
      dataIndex: "ItemCode",
      key: "ItemCode",
      width: 150
    },
    {
      title: "产品名称",
      dataIndex: "ItemName",
      key: "ItemName",
      width: 200,
      ellipsis: true
    },
    {
      title: "来源单号",
      dataIndex: "SourceDocNo",
      key: "SourceDocNo",
      width: 160,
      render: (value?: string) => value || "-"
    },
    {
      title: "来源行号",
      dataIndex: "SourceDocLineNo",
      key: "SourceDocLineNo",
      width: 100,
      render: (value?: string) => value || "-"
    },
    {
      title: "单据类型",
      dataIndex: "SourceDocType",
      key: "SourceDocType",
      width: 120,
      align: "center",
      render: (value: number) => renderBillTypeTag(value)
    },
    {
      title: "EAN",
      dataIndex: "EAN",
      key: "EAN",
      width: 150,
      render: (value?: string) => value || "-"
    },
    {
      title: "当前组织",
      dataIndex: "CurrentOrgCode",
      key: "CurrentOrgCode",
      width: 150,
      render: (value?: string) => value || "-"
    },
    {
      title: "当前仓库",
      dataIndex: "CurrentWhsCode",
      key: "CurrentWhsCode",
      width: 150,
      render: (value?: string) => value || "-"
    },
    {
      title: "状态",
      dataIndex: "Status",
      key: "Status",
      width: 100,
      align: "center",
      render: (value: number) => {
        const status = SERIAL_NUMBER_STATUS[value];

        return status ? (
          <Tag color={status.color} bordered={false}>
            {status.text}
          </Tag>
        ) : (
          <Tag>{`未知状态(${value})`}</Tag>
        );
      }
    },
    {
      title: "包装日期",
      dataIndex: "PackingDate",
      key: "PackingDate",
      width: 130,
      render: (value?: string) => {
        if (!value) return "-";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
          ? "-"
          : date.toLocaleDateString("zh-CN");
      }
    },
    {
      title: "打印次数",
      dataIndex: "PrintCount",
      key: "PrintCount",
      width: 100,
      align: "center",
      render: (value?: number) => value ?? 0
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
            <BarcodeOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              序列号管理
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              查询和管理产品序列号信息
            </Text>
          </div>
        </Space>
      </div>

      {/* 序列号列表 */}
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
            marginBottom: 20
          }}
        >
          <Title level={5} style={{ margin: 0 }}>
            序列号列表
          </Title>

          <Button
            type="text"
            size="small"
            icon={<ReloadOutlined />}
            loading={loading}
            onClick={fetchSerialNumbers}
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
            <Col xs={24} sm={12} md={6}>
              <Input
                allowClear
                placeholder="产品编码"
                value={filters.ItemCode}
                onChange={(e) => handleFilterChange("ItemCode", e.target.value)}
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Input
                allowClear
                placeholder="产品名称"
                value={filters.ItemName}
                onChange={(e) => handleFilterChange("ItemName", e.target.value)}
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Input
                allowClear
                placeholder="序列号"
                value={filters.SN}
                onChange={(e) => handleFilterChange("SN", e.target.value)}
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Input
                allowClear
                placeholder="来源单号"
                value={filters.SourceDocNo}
                onChange={(e) =>
                  handleFilterChange("SourceDocNo", e.target.value)
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col span={24}>
              <Space>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={handleSearch}
                >
                  查询
                </Button>

                <Button icon={<ReloadOutlined />} onClick={handleReset}>
                  重置
                </Button>
              </Space>
            </Col>
          </Row>
        </div>

        {/* 表格 */}
        <Table<SerialNumberDto>
          rowKey="Id"
          columns={columns}
          dataSource={serialNumbers}
          loading={loading}
          scroll={{ x: 1300 }}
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
            emptyText: <Empty description="暂无序列号数据" />
          }}
        />
      </Card>
    </div>
  );
}
