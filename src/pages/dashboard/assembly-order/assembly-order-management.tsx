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
  Typography,
  message
} from "antd";

import type { TableColumnsType } from "antd";

import {
  EyeOutlined,
  FileTextOutlined,
  ReloadOutlined,
  SearchOutlined,
  UnorderedListOutlined
} from "@ant-design/icons";

import dayjs from "dayjs";

import { getAssemblyOrders } from "src/api/assembly-order";

import { getErrorMessage } from "src/lib/error";

import type {
  AssemblyOrderDto,
  AssemblyOrderQueryDto
} from "src/types/assembly-order";

import AssemblyOrderDetailModal from "src/components/assembly-order/assembly-order-detail-modal";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm:ss";

// ----------------------------------------------------------------------
// 创建空查询条件
// ----------------------------------------------------------------------

const createEmptyFilters = (): AssemblyOrderQueryDto => ({
  OrgCode: undefined,
  SerialNumberId: undefined
});

// ----------------------------------------------------------------------

export default function AssemblyOrderManagement() {
  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [orders, setOrders] = useState<AssemblyOrderDto[]>([]);

  const [loading, setLoading] = useState(false);

  // 编辑中的查询条件
  const [filters, setFilters] =
    useState<AssemblyOrderQueryDto>(createEmptyFilters);

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] =
    useState<AssemblyOrderQueryDto>(createEmptyFilters);

  // 查询触发标识
  const [searchKey, setSearchKey] = useState(0);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  // 详情弹窗
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<AssemblyOrderDto>();

  // ----------------------------------------------------------------------
  // 查询装配单
  // ----------------------------------------------------------------------

  const fetchOrders = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getAssemblyOrders(queryFilters);

      if (!result.Success) {
        throw new Error(result.Message || "查询装配单失败");
      }

      setOrders(result.AssemblyOrders || []);
    } catch (error) {
      message.error(getErrorMessage(error));
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [queryFilters]);

  // ----------------------------------------------------------------------
  // 判断是否具备完整查询条件
  // ----------------------------------------------------------------------

  const hasQueryConditions =
    !!queryFilters.OrgCode?.trim() &&
    queryFilters.SerialNumberId !== undefined &&
    Number.isSafeInteger(queryFilters.SerialNumberId) &&
    queryFilters.SerialNumberId > 0;

  // ----------------------------------------------------------------------
  // 自动查询
  // 只有提交完整查询条件后才请求接口
  // ----------------------------------------------------------------------

  useEffect(() => {
    if (!hasQueryConditions) {
      setOrders([]);
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchOrders();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchOrders, searchKey, hasQueryConditions]);

  // ----------------------------------------------------------------------
  // 搜索
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    const orgCode = filters.OrgCode?.trim();

    const serialNumberId = filters.SerialNumberId;

    if (!orgCode) {
      message.warning("请输入组织编码");
      return;
    }

    if (
      serialNumberId === undefined ||
      !Number.isSafeInteger(serialNumberId) ||
      serialNumberId <= 0
    ) {
      message.warning("请输入有效的序列号 ID");
      return;
    }

    const nextFilters: AssemblyOrderQueryDto = {
      OrgCode: orgCode,
      SerialNumberId: serialNumberId
    };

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

    setOrders([]);
  };

  // ----------------------------------------------------------------------
  // 打开详情
  // 直接传递选中的装配单对象
  // ----------------------------------------------------------------------

  const handleOpenDetail = (order: AssemblyOrderDto) => {
    setSelectedOrder(order);
    setDetailOpen(true);
  };

  // ----------------------------------------------------------------------
  // 关闭详情
  // ----------------------------------------------------------------------

  const handleCloseDetail = () => {
    setDetailOpen(false);
    setSelectedOrder(undefined);
  };

  // ----------------------------------------------------------------------
  // 表格列
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<AssemblyOrderDto> = [
    {
      title: "装配单 ID",
      dataIndex: "Id",
      key: "Id",
      width: 160,
      render: (value: number) => <Text strong>{value}</Text>
    },

    {
      title: "组织编码",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 160,
      render: (value: string) => <Text strong>{value}</Text>
    },

    {
      title: "创建时间",
      dataIndex: "CreatedOn",
      key: "CreatedOn",
      width: 180,
      render: (value: string | null) =>
        value ? dayjs(value).format(DATE_TIME_FORMAT) : "-"
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      fixed: "right",
      align: "center",
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => handleOpenDetail(record)}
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
            <FileTextOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              装配单管理
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              查询和管理产品装配记录及关联物料序列号
            </Text>
          </div>
        </Space>
      </div>

      {/* 查询条件 */}

      <Card
        title={
          <Space>
            <SearchOutlined />
            <span>装配单查询</span>
          </Space>
        }
        variant="borderless"
        style={{ marginBottom: 24 }}
        styles={{
          body: {
            padding: 24
          }
        }}
      >
        <Space orientation="vertical" size={18} style={{ width: "100%" }}>
          {/* 第一行：基础查询条件 */}

          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={8}>
              <div style={{ marginBottom: 8 }}>
                组织编码 <Text type="danger">*</Text>
              </div>

              <Input
                allowClear
                placeholder="请输入组织编码"
                value={filters.OrgCode}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    OrgCode: event.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={8}>
              <div style={{ marginBottom: 8 }}>
                序列号 ID <Text type="danger">*</Text>
              </div>

              <Input
                allowClear
                type="number"
                placeholder="请输入序列号 ID"
                value={filters.SerialNumberId}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    SerialNumberId: event.target.value
                      ? Number(event.target.value)
                      : undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>
          </Row>

          {/* 操作按钮 */}

          <Row justify="end">
            <Space wrap>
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
            </Space>
          </Row>
        </Space>
      </Card>

      {/* 装配单列表 */}

      <Card
        title={
          <Space>
            <UnorderedListOutlined />
            <span>装配单列表</span>
          </Space>
        }
        variant="borderless"
        styles={{
          body: {
            padding: 24
          }
        }}
      >
        <Table<AssemblyOrderDto>
          rowKey="Id"
          columns={columns}
          dataSource={orders}
          loading={loading}
          scroll={{ x: 1050 }}
          pagination={{
            current: pageIndex,
            pageSize,
            total: orders.length,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50, 100],
            showTotal: (count) => `共 ${count} 条`,
            showQuickJumper: true,
            onChange: (page, size) => {
              setPageIndex(page);
              setPageSize(size);
            }
          }}
          locale={{
            emptyText: (
              <Empty
                description={
                  hasQueryConditions
                    ? "暂无装配单"
                    : "请输入组织编码和序列号 ID 后查询"
                }
              />
            )
          }}
        />
      </Card>

      {/* 装配单详情弹窗 */}

      <AssemblyOrderDetailModal
        open={detailOpen}
        order={selectedOrder}
        onClose={handleCloseDetail}
      />
    </div>
  );
}
