import { useCallback, useEffect, useState } from "react";

import {
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Input,
  InputNumber,
  Row,
  Space,
  Table,
  Tag,
  Typography,
  message
} from "antd";

import type { TableColumnsType, TablePaginationConfig } from "antd";

import {
  EyeOutlined,
  FileTextOutlined,
  ReloadOutlined,
  SearchOutlined,
  UnorderedListOutlined
} from "@ant-design/icons";

import dayjs from "dayjs";

import { getPickingOrders } from "src/api/picking-order";

import { getErrorMessage } from "src/lib/error";

import type {
  IPickingOrderQuery,
  IPickingOrderListDto
} from "src/types/picking-order";
import PickingOrderDetailModal from "src/components/picking-order/picking-order-detail-modal";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const DEFAULT_PAGE_SIZE = 10;

const DATE_FORMAT = "YYYY-MM-DD";
const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm:ss";

// ----------------------------------------------------------------------
// 创建空查询条件
// ----------------------------------------------------------------------

const createEmptyFilters = (): IPickingOrderQuery => ({
  Id: undefined,
  OrgCode: undefined,
  ItemCode: undefined,
  ItemName: undefined,
  Sn: undefined,
  StartDate: undefined,
  EndDate: undefined
});

// ----------------------------------------------------------------------
// 拣货状态
// ----------------------------------------------------------------------

const renderPickingOrderStatus = (status: number) => {
  switch (status) {
    case 0:
      return <Tag color="default">草稿</Tag>;

    case 1:
      return <Tag color="processing">部分拣货</Tag>;

    case 2:
      return <Tag color="success">已完成</Tag>;

    case 3:
      return <Tag color="error">已关闭</Tag>;

    default:
      return <Tag>未知状态</Tag>;
  }
};

// ----------------------------------------------------------------------
// 库位类型
// ----------------------------------------------------------------------

const renderLocationType = (type: number) => {
  switch (type) {
    case 1:
      return <Tag color="blue">普通库位</Tag>;

    case 2:
      return <Tag color="orange">销售退货</Tag>;

    case 3:
      return <Tag color="purple">维修退货</Tag>;

    default:
      return <Tag>未知类型</Tag>;
  }
};

// ----------------------------------------------------------------------
// 页面组件
// ----------------------------------------------------------------------

export default function PickingOrderManagement() {
  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [orders, setOrders] = useState<IPickingOrderListDto[]>([]);
  const [loading, setLoading] = useState(false);

  // 编辑中的查询条件
  const [filters, setFilters] =
    useState<IPickingOrderQuery>(createEmptyFilters);

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] =
    useState<IPickingOrderQuery>(createEmptyFilters);

  // 查询触发标识
  const [searchKey, setSearchKey] = useState(0);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number>();
  // ----------------------------------------------------------------------
  // 查询拣货单
  // ----------------------------------------------------------------------

  const fetchOrders = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getPickingOrders({
        ...queryFilters,
        PageIndex: pageIndex,
        PageSize: pageSize
      });

      if (!result.Success) {
        throw new Error(result.Message || "查询拣货单失败");
      }

      setOrders(result.PickingOrders || []);
      setTotal(result.TotalCount || 0);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [queryFilters, pageIndex, pageSize]);

  // ----------------------------------------------------------------------
  // 自动查询
  // 只有提交查询条件后才请求接口
  // ----------------------------------------------------------------------

  useEffect(() => {
    const hasConditions = Object.values(queryFilters).some(
      (value) =>
        value !== undefined && value !== null && String(value).trim() !== ""
    );

    if (!hasConditions) {
      setOrders([]);
      setTotal(0);
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchOrders();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchOrders, searchKey, queryFilters]);

  // ----------------------------------------------------------------------
  // 搜索
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    const nextFilters: IPickingOrderQuery = {
      ...filters,
      Id: filters.Id || undefined,
      OrgCode: filters.OrgCode?.trim() || undefined,
      ItemCode: filters.ItemCode?.trim() || undefined,
      ItemName: filters.ItemName?.trim() || undefined,
      Sn: filters.Sn?.trim() || undefined
    };

    // 日期必须同时选择
    if (
      (nextFilters.StartDate && !nextFilters.EndDate) ||
      (!nextFilters.StartDate && nextFilters.EndDate)
    ) {
      message.warning("请选择完整的开始日期和结束日期");
      return;
    }

    // 校验日期
    if (nextFilters.StartDate && nextFilters.EndDate) {
      const startDate = dayjs(nextFilters.StartDate);
      const endDate = dayjs(nextFilters.EndDate);

      if (!startDate.isValid() || !endDate.isValid()) {
        message.warning("请选择有效的日期");
        return;
      }

      if (endDate.isBefore(startDate, "day")) {
        message.warning("结束日期不能早于开始日期");
        return;
      }

      nextFilters.StartDate = startDate.format(DATE_FORMAT);
      nextFilters.EndDate = endDate.format(DATE_FORMAT);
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

    setOrders([]);
    setTotal(0);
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
  // 打开详情
  // ----------------------------------------------------------------------

  const handleOpenDetail = (id: number) => {
    setSelectedOrderId(id);
    setDetailOpen(true);
  };

  // ----------------------------------------------------------------------
  // 关闭详情
  // ----------------------------------------------------------------------

  const handleCloseDetail = () => {
    setDetailOpen(false);
    setSelectedOrderId(undefined);
  };

  // ----------------------------------------------------------------------
  // 表格列
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<IPickingOrderListDto> = [
    {
      title: "组织",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 100
    },
    {
      title: "单据编号",
      dataIndex: "Id",
      key: "Id",
      width: 100
    },
    {
      title: "客户",
      dataIndex: "CustomerName",
      key: "CustomerName",
      width: 180,
      render: (value: string) => value || <Text type="secondary">-</Text>
    },
    {
      title: "拣货状态",
      dataIndex: "DocStatus",
      key: "DocStatus",
      width: 120,
      align: "center",
      render: (value: number) => renderPickingOrderStatus(value)
    },
    {
      title: "库位类型",
      dataIndex: "LocationType",
      key: "LocationType",
      width: 130,
      align: "center",
      render: (value: number) => renderLocationType(value)
    },

    {
      title: "创建人",
      dataIndex: "CreatedBy",
      key: "CreatedBy",
      width: 110,
      render: (value: string) => value || <Text type="secondary">-</Text>
    },
    {
      title: "创建时间",
      dataIndex: "CreatedOn",
      key: "CreatedOn",
      width: 180,
      render: (value: string) =>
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
          onClick={() => handleOpenDetail(record.Id)}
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
              拣货单
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              查询拣货单、查看物料分配及序列号信息
            </Text>
          </div>
        </Space>
      </div>

      {/* 查询条件 */}

      <Card
        title={
          <Space>
            <SearchOutlined />
            <span>拣货单查询</span>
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
            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>组织编码</div>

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

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>单据编号</div>

              <InputNumber
                allowClear
                style={{ width: "100%" }}
                min={1}
                precision={0}
                controls={false}
                placeholder="请输入单据编号"
                value={filters.Id}
                onChange={(value) =>
                  setFilters((prev) => ({
                    ...prev,
                    Id: value === null ? undefined : value
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>物料编码</div>

              <Input
                allowClear
                placeholder="请输入物料编码"
                value={filters.ItemCode}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    ItemCode: event.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>物料名称</div>

              <Input
                allowClear
                placeholder="请输入物料名称"
                value={filters.ItemName}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    ItemName: event.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>
          </Row>

          {/* 第二行：创建时间 */}

          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>产品序列号 SN</div>

              <Input
                allowClear
                placeholder="请输入产品序列号"
                value={filters.Sn}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    Sn: event.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>
            <Col xs={24} md={12} lg={12}>
              <div style={{ marginBottom: 8 }}>创建时间</div>

              <RangePicker
                style={{ width: "100%" }}
                allowClear
                format={DATE_FORMAT}
                placeholder={["开始日期", "结束日期"]}
                value={
                  filters.StartDate && filters.EndDate
                    ? [dayjs(filters.StartDate), dayjs(filters.EndDate)]
                    : null
                }
                onChange={(dates) =>
                  setFilters((prev) => ({
                    ...prev,
                    StartDate: dates?.[0]
                      ? dates[0].format(DATE_FORMAT)
                      : undefined,
                    EndDate: dates?.[1]
                      ? dates[1].format(DATE_FORMAT)
                      : undefined
                  }))
                }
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

      {/* 拣货单列表 */}

      <Card
        title={
          <Space>
            <UnorderedListOutlined />
            <span>拣货单列表</span>
          </Space>
        }
        variant="borderless"
        styles={{
          body: {
            padding: 24
          }
        }}
      >
        <Table<IPickingOrderListDto>
          rowKey="Id"
          columns={columns}
          dataSource={orders}
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 1100 }}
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
                  Object.values(queryFilters).some(
                    (value) =>
                      value !== undefined &&
                      value !== null &&
                      String(value).trim() !== ""
                  )
                    ? "暂无拣货单"
                    : "请填写查询条件后查询"
                }
              />
            )
          }}
        />
      </Card>

      {/* 拣货单详情弹窗 */}

      <PickingOrderDetailModal
        open={detailOpen}
        orderId={selectedOrderId}
        onClose={handleCloseDetail}
      />
    </div>
  );
}
