import { useCallback, useEffect, useState } from "react";

import {
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Input,
  Row,
  Space,
  Table,
  Typography,
  message
} from "antd";

import type { TableColumnsType, TablePaginationConfig } from "antd";

import {
  EyeOutlined,
  FileTextOutlined,
  ReloadOutlined,
  SearchOutlined
} from "@ant-design/icons";

import dayjs from "dayjs";

import { getTransactionOrders } from "src/api/transaction-order";

import { getErrorMessage } from "src/lib/error";

import type {
  ITransactionOrderItem,
  ITransactionOrderQuery
} from "src/types/transaction-order";

import TransactionOrderDetailModal from "src/components/transaction-order/transaction-order-detail-modal";
import { renderBillTypeTag } from "src/constants/bill-type";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------

const createEmptyFilters = (): ITransactionOrderQuery => ({
  OrgCode: undefined,
  DocNo: undefined,
  ItemCode: undefined,
  SN: undefined,
  StartDate: undefined,
  EndDate: undefined
});

// ----------------------------------------------------------------------

export default function TransactionOrderManagement() {
  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [orders, setOrders] = useState<ITransactionOrderItem[]>([]);
  const [loading, setLoading] = useState(false);

  // 用户正在编辑的查询条件
  const [filters, setFilters] =
    useState<ITransactionOrderQuery>(createEmptyFilters);

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] =
    useState<ITransactionOrderQuery>(createEmptyFilters);

  // 查询触发标识，用于支持相同条件重复查询
  const [searchKey, setSearchKey] = useState(0);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 详情弹窗
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number>();

  // ----------------------------------------------------------------------
  // 查询交易单据
  // ----------------------------------------------------------------------

  const fetchOrders = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getTransactionOrders({
        ...queryFilters,
        PageIndex: pageIndex,
        PageSize: pageSize
      });

      if (!result.Success) {
        throw new Error(result.Message || "查询交易单据失败");
      }

      setOrders(result.TransactionOrders || []);
      setTotal(result.TotalCount || 0);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [queryFilters, pageIndex, pageSize]);

  // ----------------------------------------------------------------------
  // 自动查询
  // ----------------------------------------------------------------------

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchOrders();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchOrders, searchKey]);

  // ----------------------------------------------------------------------
  // 搜索
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    // 提交当前输入的查询条件
    setQueryFilters({ ...filters });

    // 查询条件改变，始终从第一页开始
    setPageIndex(1);

    // 触发查询，支持相同条件重复查询
    setSearchKey((prev) => prev + 1);
  };

  // ----------------------------------------------------------------------
  // 重置
  // ----------------------------------------------------------------------

  const handleReset = () => {
    const emptyFilters = createEmptyFilters();

    // 清空输入条件
    setFilters(emptyFilters);

    // 清空已提交条件
    setQueryFilters(emptyFilters);

    // 回到第一页
    setPageIndex(1);

    // 触发查询
    setSearchKey((prev) => prev + 1);
  };

  // ----------------------------------------------------------------------
  // 刷新
  // ----------------------------------------------------------------------

  const handleRefresh = () => {
    // 保留当前查询条件和页码
    setSearchKey((prev) => prev + 1);
  };

  // ----------------------------------------------------------------------
  // 分页
  // ----------------------------------------------------------------------

  const handleTableChange = (pagination: TablePaginationConfig) => {
    const nextPageSize = pagination.pageSize || DEFAULT_PAGE_SIZE;
    const nextPageIndex = pagination.current || 1;

    // 修改每页条数时回到第一页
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

  const columns: TableColumnsType<ITransactionOrderItem> = [
    {
      title: "组织",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 100
    },
    {
      title: "单据编号",
      dataIndex: "DocNo",
      key: "DocNo",
      width: 200,
      render: (value: string) => (
        <Text strong copyable={{ text: value }}>
          {value}
        </Text>
      )
    },
    {
      title: "单据类型",
      dataIndex: "DocType",
      key: "DocType",
      width: 120,
      align: "center",
      render: (value: number) => renderBillTypeTag(value)
    },    
    {
      title: "客户",
      key: "Customer",
      width: 180,
      render: (_, record) =>
        record.CustomerName || record.CustomerCode ? (
          <div>
            <Text>{record.CustomerName || "-"}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.CustomerCode}
            </Text>
          </div>
        ) : (
          <Text type="secondary">-</Text>
        )
    },
    {
      title: "供应商",
      key: "Supplier",
      width: 180,
      render: (_, record) =>
        record.SupplierName || record.SupplierCode ? (
          <div>
            <Text>{record.SupplierName || "-"}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.SupplierCode}
            </Text>
          </div>
        ) : (
          <Text type="secondary">-</Text>
        )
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
      dataIndex: "CreateDate",
      key: "CreateDate",
      width: 170,
      render: (value: string | null) =>
        value ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : "-"
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      fixed: "right",
      align: "right",
      render: (_, record) => (
        <Button
          type="text"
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
            <FileTextOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              交易单据
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              查询和管理采购、销售、库存及其他业务交易记录
            </Text>
          </div>
        </Space>
      </div>

      {/* 交易单据列表 */}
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
            单据列表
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
          <Row gutter={[12, 12]} align="middle">
            <Col xs={24} sm={12} md={8} lg={5}>
              <Input
                allowClear
                placeholder="组织代码"
                value={filters.OrgCode}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    OrgCode: e.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={5}>
              <Input
                allowClear
                placeholder="单据编号"
                value={filters.DocNo}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    DocNo: e.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={5}>
              <Input
                allowClear
                placeholder="物料编码"
                value={filters.ItemCode}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    ItemCode: e.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={8} lg={5}>
              <Input
                allowClear
                placeholder="产品序列号 SN"
                value={filters.SN}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    SN: e.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={24} md={16} lg={8}>
              <RangePicker
                style={{ width: "100%" }}
                allowClear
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
                      ? dates[0].format("YYYY-MM-DD")
                      : undefined,
                    EndDate: dates?.[1]
                      ? dates[1].format("YYYY-MM-DD")
                      : undefined
                  }))
                }
              />
            </Col>

            <Col xs={24} sm={24} md={8} lg={16}>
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

        {/* 交易单据表格 */}
        <Table<ITransactionOrderItem>
          rowKey="Id"
          columns={columns}
          dataSource={orders}
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 1450 }}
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
            emptyText: <Empty description="暂无交易单据" />
          }}
        />
      </Card>

      {/* 交易单据详情弹窗 */}
      <TransactionOrderDetailModal
        open={detailOpen}
        orderId={selectedOrderId}
        onClose={handleCloseDetail}
      />
    </div>
  );
}
