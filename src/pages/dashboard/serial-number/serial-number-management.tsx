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
  Typography,
  message
} from "antd";

import type { TableColumnsType, TablePaginationConfig } from "antd";

import {
  BarcodeOutlined,
  ReloadOutlined,
  SearchOutlined
} from "@ant-design/icons";

import dayjs from "dayjs";

import { getSerialNumbers } from "src/api/serial-number";

import { getErrorMessage } from "src/lib/error";

import type {
  SerialNumberDto,
  GetSerialNumbersRequest
} from "src/types/serial-number";

import { renderBillTypeTag } from "src/constants/bill-type";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

const DATE_FORMAT = "YYYY-MM-DD";

// ----------------------------------------------------------------------
// 查询条件
// ----------------------------------------------------------------------

interface SerialNumberFilters {
  ItemCode: string;
  ItemName: string;
  SN: string;
  SourceDocNo: string;
}

const createEmptyFilters = (): SerialNumberFilters => ({
  ItemCode: "",
  ItemName: "",
  SN: "",
  SourceDocNo: ""
});

// ----------------------------------------------------------------------
// 序列号状态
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

  // 当前编辑的查询条件
  const [filters, setFilters] =
    useState<SerialNumberFilters>(createEmptyFilters);

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] =
    useState<SerialNumberFilters>(createEmptyFilters);

  // 查询触发标识，支持相同条件重复查询
  const [searchKey, setSearchKey] = useState(0);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // ----------------------------------------------------------------------
  // 是否存在有效查询条件
  // ----------------------------------------------------------------------

  const hasQueryConditions = Object.values(queryFilters).some(
    (value) => value.trim() !== ""
  );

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
      setTotal(result.TotalCount || 0);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [pageIndex, pageSize, queryFilters]);

  // ----------------------------------------------------------------------
  // 自动查询
  // 只有提交查询条件后才请求接口
  // ----------------------------------------------------------------------

  useEffect(() => {
    if (!hasQueryConditions) {
      setSerialNumbers([]);
      setTotal(0);
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchSerialNumbers();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchSerialNumbers, searchKey, hasQueryConditions]);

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
    const nextFilters: SerialNumberFilters = {
      ItemCode: filters.ItemCode.trim(),
      ItemName: filters.ItemName.trim(),
      SN: filters.SN.trim(),
      SourceDocNo: filters.SourceDocNo.trim()
    };

    const hasConditions = Object.values(nextFilters).some(
      (value) => value !== ""
    );

    if (!hasConditions) {
      message.warning("请至少填写一个查询条件");
      return;
    }

    setFilters(nextFilters);
    setQueryFilters(nextFilters);
    setPageIndex(1);
    setSearchKey((prev) => prev + 1);
  };

  // ----------------------------------------------------------------------
  // 重置
  // ----------------------------------------------------------------------

  const handleReset = () => {
    const emptyFilters = createEmptyFilters();

    setFilters(emptyFilters);
    setQueryFilters(emptyFilters);

    setPageIndex(1);
    setPageSize(DEFAULT_PAGE_SIZE);

    setSearchKey((prev) => prev + 1);

    setSerialNumbers([]);
    setTotal(0);
  };

  // ----------------------------------------------------------------------
  // 刷新
  // ----------------------------------------------------------------------

  const handleRefresh = () => {
    if (!hasQueryConditions) {
      message.warning("请先填写查询条件");
      return;
    }

    setSearchKey((prev) => prev + 1);
  };

  // ----------------------------------------------------------------------
  // 分页
  // ----------------------------------------------------------------------

  const handleTableChange = (pagination: TablePaginationConfig) => {
    const nextPageSize = pagination.pageSize || DEFAULT_PAGE_SIZE;
    const nextPageIndex = pagination.current || 1;

    if (nextPageSize !== pageSize) {
      setPageIndex(1);
    } else {
      setPageIndex(nextPageIndex);
    }

    setPageSize(nextPageSize);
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

        const date = dayjs(value);

        return date.isValid() ? date.format(DATE_FORMAT) : "-";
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
          alignItems: "center",
          justifyContent: "space-between",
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
              查询和管理产品序列号及库存流转信息
            </Text>
          </div>
        </Space>
      </div>

      {/* 查询条件 */}

      <Card
        title={
          <Space>
            <SearchOutlined />
            <span>序列号查询</span>
          </Space>
        }
        variant="borderless"
        style={{ marginBottom: 20 }}
      >
        <Space orientation="vertical" size={18} style={{ width: "100%" }}>
          {/* 第一行：基础查询条件 */}

          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>产品编码</div>

              <Input
                allowClear
                placeholder="请输入产品编码"
                value={filters.ItemCode}
                onChange={(event) =>
                  handleFilterChange("ItemCode", event.target.value)
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>产品名称</div>

              <Input
                allowClear
                placeholder="请输入产品名称"
                value={filters.ItemName}
                onChange={(event) =>
                  handleFilterChange("ItemName", event.target.value)
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>产品序列号 SN</div>

              <Input
                allowClear
                placeholder="请输入产品序列号"
                value={filters.SN}
                onChange={(event) =>
                  handleFilterChange("SN", event.target.value)
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>来源单据编号</div>

              <Input
                allowClear
                placeholder="请输入来源单据编号"
                value={filters.SourceDocNo}
                onChange={(event) =>
                  handleFilterChange("SourceDocNo", event.target.value)
                }
                onPressEnter={handleSearch}
              />
            </Col>
          </Row>

          {/* 第二行：操作按钮 */}

          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24}>
              <Space
                wrap
                style={{
                  width: "100%",
                  justifyContent: "flex-end"
                }}
              >
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={handleSearch}
                  loading={loading}
                >
                  查询
                </Button>

                <Button icon={<ReloadOutlined />} onClick={handleReset}>
                  重置
                </Button>

                <Button
                  icon={<ReloadOutlined />}
                  onClick={handleRefresh}
                  loading={loading}
                >
                  刷新
                </Button>
              </Space>
            </Col>
          </Row>
        </Space>
      </Card>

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
            onClick={handleRefresh}
          >
            刷新
          </Button>
        </div>

        {/* 序列号表格 */}

        <Table<SerialNumberDto>
          rowKey="Id"
          columns={columns}
          dataSource={serialNumbers}
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 1500 }}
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
            emptyText: (
              <Empty
                description={
                  hasQueryConditions ? "暂无序列号数据" : "请填写查询条件后查询"
                }
              />
            )
          }}
        />
      </Card>
    </div>
  );
}
