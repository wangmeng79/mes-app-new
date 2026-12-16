import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Descriptions,
  Empty,
  Input,
  Modal,
  Table,
  Tabs,
  Typography,
  Tag,
  message
} from "antd";

import type { TableColumnsType } from "antd";

import { SearchOutlined } from "@ant-design/icons";

import dayjs from "dayjs";

import { getPickingOrder } from "src/api/picking-order";

import { getErrorMessage } from "src/lib/error";

import type {
  IPickingOrderItem,
  IPickingOrderDetail,
  IPickingOrderLocation,
  IPickingOrderSerialNumber
} from "src/types/picking-order";

// ----------------------------------------------------------------------

const { Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------
// Props
// ----------------------------------------------------------------------

interface PickingOrderDetailProps {
  open: boolean;
  orderId?: number;
  onClose: () => void;
}

// ----------------------------------------------------------------------
// 工具函数
// ----------------------------------------------------------------------

const formatDate = (value?: string | null) => {
  return value ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : "-";
};

const formatDateOnly = (value?: string | null) => {
  return value ? dayjs(value).format("YYYY-MM-DD") : "-";
};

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
// Props
// ----------------------------------------------------------------------

export default function PickingOrderDetailModal({
  open,
  orderId,
  onClose
}: PickingOrderDetailProps) {
  const [order, setOrder] = useState<IPickingOrderItem>();
  const [loading, setLoading] = useState(false);

  // 拣货明细搜索与分页
  const [detailKeyword, setDetailKeyword] = useState("");
  const [detailPage, setDetailPage] = useState(1);
  const [detailPageSize, setDetailPageSize] = useState(DEFAULT_PAGE_SIZE);

  // 序列号搜索与分页
  const [serialKeyword, setSerialKeyword] = useState("");
  const [serialPage, setSerialPage] = useState(1);
  const [serialPageSize, setSerialPageSize] = useState(DEFAULT_PAGE_SIZE);

  // --------------------------------------------------------------------
  // 加载拣货单详情
  // --------------------------------------------------------------------

  const fetchDetail = useCallback(async () => {
    if (!orderId || !Number.isSafeInteger(orderId) || orderId <= 0) {
      setOrder(undefined);
      return;
    }

    setLoading(true);

    try {
      const pickingOrder = await getPickingOrder(orderId);

      setOrder(pickingOrder);
    } catch (error) {
      message.error(getErrorMessage(error));
      setOrder(undefined);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  // --------------------------------------------------------------------
  // 弹窗打开、关闭或切换单据时重置状态
  // --------------------------------------------------------------------

  useEffect(() => {
    if (!open) {
      setOrder(undefined);

      setDetailKeyword("");
      setDetailPage(1);
      setDetailPageSize(DEFAULT_PAGE_SIZE);

      setSerialKeyword("");
      setSerialPage(1);
      setSerialPageSize(DEFAULT_PAGE_SIZE);

      return;
    }

    if (!orderId) {
      setOrder(undefined);
      return;
    }

    setOrder(undefined);

    setDetailKeyword("");
    setDetailPage(1);
    setDetailPageSize(DEFAULT_PAGE_SIZE);

    setSerialKeyword("");
    setSerialPage(1);
    setSerialPageSize(DEFAULT_PAGE_SIZE);

    void fetchDetail();
  }, [open, orderId, fetchDetail]);

  // --------------------------------------------------------------------
  // 拣货明细
  // --------------------------------------------------------------------

  const details = useMemo(
    () => order?.PickingOrderDetails || [],
    [order?.PickingOrderDetails]
  );

  const filteredDetails = useMemo(() => {
    const keyword = detailKeyword.trim().toLowerCase();

    if (!keyword) {
      return details;
    }

    return details.filter((item) =>
      [item.DocNum, item.ItemCode, item.ItemName, item.Comments].some((value) =>
        value?.toLowerCase().includes(keyword)
      )
    );
  }, [details, detailKeyword]);

  // --------------------------------------------------------------------
  // 序列号
  // --------------------------------------------------------------------

  const serialNumbers = useMemo(
    () => order?.PickingOrderSerialNumbers || [],
    [order?.PickingOrderSerialNumbers]
  );

  const filteredSerialNumbers = useMemo(() => {
    const keyword = serialKeyword.trim().toLowerCase();

    if (!keyword) {
      return serialNumbers;
    }

    return serialNumbers.filter((item) =>
      [item.SN, item.ItemCode, item.ItemName].some((value) =>
        value?.toLowerCase().includes(keyword)
      )
    );
  }, [serialNumbers, serialKeyword]);

  // --------------------------------------------------------------------
  // 库位分配列
  // --------------------------------------------------------------------

  const locationColumns: TableColumnsType<IPickingOrderLocation> = [
    {
      title: "库位编码",
      dataIndex: "LocationCode",
      key: "LocationCode",
      width: 150
    },
    {
      title: "库位名称",
      dataIndex: "LocationName",
      key: "LocationName",
      width: 180
    },
    {
      title: "分配数量",
      dataIndex: "Quantity",
      key: "Quantity",
      width: 120,
      align: "right",
      render: (value: number) => (
        <Text strong>{value?.toLocaleString() ?? "-"}</Text>
      )
    },
    {
      title: "已拣数量",
      dataIndex: "PickedQty",
      key: "PickedQty",
      width: 120,
      align: "right",
      render: (value: number) => (
        <Text type="success">{value?.toLocaleString() ?? "-"}</Text>
      )
    }
  ];

  // --------------------------------------------------------------------
  // 拣货明细列
  // --------------------------------------------------------------------

  const detailColumns: TableColumnsType<IPickingOrderDetail> = [
    {
      title: "物料编码",
      dataIndex: "ItemCode",
      key: "ItemCode",
      width: 150
    },
    {
      title: "物料名称",
      dataIndex: "ItemName",
      key: "ItemName",
      width: 180
    },
    {
      title: "需求数量",
      dataIndex: "RequiredQuantity",
      key: "RequiredQuantity",
      width: 100,
      align: "right"
    },
    {
      title: "已分配",
      dataIndex: "AllocatedQuantity",
      key: "AllocatedQuantity",
      width: 100,
      align: "right",
      render: (value: number) => <Text type="success">{value ?? 0}</Text>
    },
    {
      title: "未分配",
      dataIndex: "UnallocatedQuantity",
      key: "UnallocatedQuantity",
      width: 100,
      align: "right",
      render: (value: number) => (
        <Text type={value > 0 ? "warning" : "secondary"}>{value ?? 0}</Text>
      )
    },
    {
      title: "已拣货",
      dataIndex: "PickedQuantity",
      key: "PickedQuantity",
      width: 100,
      align: "right",
      render: (value: number) => <Text type="success">{value ?? 0}</Text>
    },
    {
      title: "剩余待拣",
      dataIndex: "RemainingPickQuantity",
      key: "RemainingPickQuantity",
      width: 110,
      align: "right",
      render: (value: number) => (
        <Text type={value > 0 ? "warning" : "success"}>{value ?? 0}</Text>
      )
    },
    {
      title: "备注",
      dataIndex: "Comments",
      key: "Comments",
      width: 180,
      ellipsis: true,
      render: (value: string) => value || "-"
    }
  ];

  // --------------------------------------------------------------------
  // 序列号列
  // --------------------------------------------------------------------

  const serialColumns: TableColumnsType<IPickingOrderSerialNumber> = [
    {
      title: "序列号 SN",
      dataIndex: "SN",
      key: "SN",
      width: 220,
      render: (value: string) =>
        value ? (
          <Text code copyable>
            {value}
          </Text>
        ) : (
          "-"
        )
    },
    {
      title: "物料编码",
      dataIndex: "ItemCode",
      key: "ItemCode",
      width: 180
    },
    {
      title: "物料名称",
      dataIndex: "ItemName",
      key: "ItemName"
    },
    {
      title: "生产日期",
      dataIndex: "ProductionDate",
      key: "ProductionDate",
      width: 150,
      render: (value?: string | null) => formatDateOnly(value)
    },
    {
      title: "包装日期",
      dataIndex: "PackingDate",
      key: "PackingDate",
      width: 150,
      render: (value?: string | null) => formatDateOnly(value)
    }
  ];

  // --------------------------------------------------------------------
  // 单据基本信息
  // --------------------------------------------------------------------

  const renderSummary = () => {
    if (!order) {
      return null;
    }

    return (
      <Descriptions
        bordered
        column={2}
        size="small"
        style={{ marginBottom: 24 }}
      >
        <Descriptions.Item label="单据 ID">{order.Id}</Descriptions.Item>

        <Descriptions.Item label="组织代码">
          {order.OrgCode || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="客户名称">
          {order.CustomerName || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="拣货状态">
          {renderPickingOrderStatus(order.DocStatus)}
        </Descriptions.Item>

        <Descriptions.Item label="库位类型">
          {renderLocationType(order.LocationType)}
        </Descriptions.Item>

        <Descriptions.Item label="创建人">
          {order.CreatedBy || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="创建时间">
          {formatDate(order.CreatedOn)}
        </Descriptions.Item>

        <Descriptions.Item label="拣货明细数量">
          {details.length}
        </Descriptions.Item>
      </Descriptions>
    );
  };

  // --------------------------------------------------------------------
  // Tabs
  // --------------------------------------------------------------------

  const tabItems = [
    {
      key: "details",
      label: `拣货明细 (${details.length})`,
      children: (
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              marginBottom: 16
            }}
          >
            <Input
              allowClear
              value={detailKeyword}
              onChange={(event) => {
                setDetailKeyword(event.target.value);
                setDetailPage(1);
              }}
              placeholder="搜索物料编码 / 名称 / 来源单号"
              prefix={<SearchOutlined />}
              style={{ width: 320, maxWidth: "100%" }}
            />
          </div>

          <Table<IPickingOrderDetail>
            rowKey="Id"
            size="small"
            columns={detailColumns}
            dataSource={filteredDetails}
            expandable={{
              expandedRowRender: (record) => (
                <div style={{ padding: "8px 16px" }}>
                  <Text strong style={{ display: "block", marginBottom: 12 }}>
                    库位分配记录
                  </Text>

                  <Table<IPickingOrderLocation>
                    rowKey="Id"
                    size="small"
                    columns={locationColumns}
                    dataSource={record.PickingOrderLocations || []}
                    pagination={false}
                    locale={{
                      emptyText: <Empty description="暂无库位分配记录" />
                    }}
                    scroll={{ x: 550 }}
                  />
                </div>
              ),
              rowExpandable: (record) =>
                (record.PickingOrderLocations || []).length > 0
            }}
            pagination={{
              current: detailPage,
              pageSize: detailPageSize,
              showSizeChanger: true,
              pageSizeOptions: [10, 20, 50, 100],
              showTotal: (total) => `共 ${total} 条`,
              onChange: (page, size) => {
                setDetailPage(page);
                setDetailPageSize(size);
              }
            }}
            locale={{
              emptyText: (
                <Empty
                  description={
                    detailKeyword.trim()
                      ? "没有找到匹配的拣货明细"
                      : "暂无拣货明细"
                  }
                />
              )
            }}
            scroll={{ x: 1200 }}
          />
        </>
      )
    },
    {
      key: "serialNumbers",
      label: `序列号 (${serialNumbers.length})`,
      children: (
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              marginBottom: 16
            }}
          >
            <Input
              allowClear
              value={serialKeyword}
              onChange={(event) => {
                setSerialKeyword(event.target.value);
                setSerialPage(1);
              }}
              placeholder="搜索序列号 / 物料编码 / 名称"
              prefix={<SearchOutlined />}
              style={{ width: 320, maxWidth: "100%" }}
            />
          </div>

          <Table<IPickingOrderSerialNumber>
            rowKey="SN"
            size="small"
            columns={serialColumns}
            dataSource={filteredSerialNumbers}
            pagination={{
              current: serialPage,
              pageSize: serialPageSize,
              showSizeChanger: true,
              pageSizeOptions: [10, 20, 50, 100],
              showTotal: (total) => `共 ${total} 条`,
              onChange: (page, size) => {
                setSerialPage(page);
                setSerialPageSize(size);
              }
            }}
            locale={{
              emptyText: (
                <Empty
                  description={
                    serialKeyword.trim()
                      ? "没有找到匹配的序列号"
                      : "暂无关联序列号"
                  }
                />
              )
            }}
            scroll={{ x: 850 }}
          />
        </>
      )
    }
  ];

  // --------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------

  return (
    <Modal
      title={`拣货单详情 #${order?.Id || orderId || ""}`}
      open={open}
      onCancel={onClose}
      width={1100}
      destroyOnHidden
      footer={null}
    >
      <div style={{ marginTop: 20 }}>
        {loading ? (
          <div style={{ padding: "80px 0", textAlign: "center" }}>
            <Text type="secondary">正在加载拣货单详情...</Text>
          </div>
        ) : !order ? (
          <Empty
            description="无法获取拣货单详情"
            style={{ padding: "60px 0" }}
          />
        ) : (
          <>
            {renderSummary()}

            <Tabs items={tabItems} />
          </>
        )}
      </div>
    </Modal>
  );
}
