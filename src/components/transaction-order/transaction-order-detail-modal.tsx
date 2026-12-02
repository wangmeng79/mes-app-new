import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Descriptions,
  Empty,
  Input,
  Modal,
  Table,
  Tabs,
  Typography,
  message
} from "antd";

import type { TableColumnsType } from "antd";

import { SearchOutlined } from "@ant-design/icons";

import dayjs from "dayjs";

import { getTransactionOrder } from "src/api/transaction-order";

import { getErrorMessage } from "src/lib/error";

import type {
  ITransactionOrderItem,
  ITransactionOrderDetail as ITransactionOrderDetailItem,
  ITransactionOrderSerialNumber
} from "src/types/transaction-order";

// ----------------------------------------------------------------------

const { Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------
// Props
// ----------------------------------------------------------------------

interface TransactionOrderDetailProps {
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

// ----------------------------------------------------------------------

export default function TransactionOrderDetailModal({
  open,
  orderId,
  onClose
}: TransactionOrderDetailProps) {
  const [order, setOrder] = useState<ITransactionOrderItem>();
  const [loading, setLoading] = useState(false);

  // 商品明细搜索与分页
  const [detailKeyword, setDetailKeyword] = useState("");
  const [detailPage, setDetailPage] = useState(1);
  const [detailPageSize, setDetailPageSize] = useState(DEFAULT_PAGE_SIZE);

  // 序列号搜索与分页
  const [serialKeyword, setSerialKeyword] = useState("");
  const [serialPage, setSerialPage] = useState(1);
  const [serialPageSize, setSerialPageSize] = useState(DEFAULT_PAGE_SIZE);

  // --------------------------------------------------------------------
  // 加载交易单据详情
  // --------------------------------------------------------------------

  const fetchDetail = useCallback(async () => {
    if (!orderId || !Number.isSafeInteger(orderId) || orderId <= 0) {
      setOrder(undefined);
      return;
    }

    setLoading(true);

    try {
      const result = await getTransactionOrder(orderId);
      setOrder(result.TransactionOrder);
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
  // 商品明细
  // --------------------------------------------------------------------

  const details = useMemo(
    () => order?.TransactionOrderDetails || [],
    [order?.TransactionOrderDetails]
  );

  const filteredDetails = useMemo(() => {
    const keyword = detailKeyword.trim().toLowerCase();

    if (!keyword) {
      return details;
    }

    return details.filter((item) =>
      [
        item.ItemCode,
        item.ItemName,
        item.SrcDocNo,
        item.SrcDocLineNo,
        item.Description
      ].some((value) => value?.toLowerCase().includes(keyword))
    );
  }, [details, detailKeyword]);

  // --------------------------------------------------------------------
  // 序列号
  // --------------------------------------------------------------------

  const serialNumbers = useMemo(
    () => order?.TransactionOrderSerialNumbers || [],
    [order?.TransactionOrderSerialNumbers]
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
  // 商品明细列
  // --------------------------------------------------------------------

  const detailColumns: TableColumnsType<ITransactionOrderDetailItem> = [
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
      title: "数量",
      dataIndex: "Quantity",
      key: "Quantity",
      width: 110,
      align: "right",
      render: (value: number) => (
        <Text strong>
          {value !== undefined && value !== null ? value.toLocaleString() : "-"}
        </Text>
      )
    },
    {
      title: "说明",
      dataIndex: "Description",
      key: "Description",
      width: 200,
      ellipsis: true
    },
    {
      title: "创建时间",
      dataIndex: "CreatedOn",
      key: "CreatedOn",
      width: 180,
      render: (value?: string | null) => formatDate(value)
    }
  ];

  // --------------------------------------------------------------------
  // 序列号列
  // --------------------------------------------------------------------

  const serialColumns: TableColumnsType<ITransactionOrderSerialNumber> = [
    {
      title: "序列号",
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

        <Descriptions.Item label="单据编号">
          {order.DocNo || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="预约单号">
          {order.AppointmentNo || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="组织代码">
          {order.OrgCode || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="仓库代码">
          {order.WhsCode || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="客户编码">
          {order.CustomerCode || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="客户名称">
          {order.CustomerName || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="供应商编码">
          {order.SupplierCode || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="供应商名称">
          {order.SupplierName || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="创建人">
          {order.CreatedBy || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="创建时间">
          {formatDate(order.CreateDate)}
        </Descriptions.Item>

        <Descriptions.Item label="备注" span={2}>
          <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {order.Comments || "-"}
          </div>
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
      label: `单据明细 (${details.length})`,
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
              placeholder="搜索物料编码 / 名称 / 来源单据"
              prefix={<SearchOutlined />}
              style={{ width: 320, maxWidth: "100%" }}
            />
          </div>

          <Table<ITransactionOrderDetailItem>
            rowKey="Id"
            size="small"
            columns={detailColumns}
            dataSource={filteredDetails}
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
                      ? "没有找到匹配的明细记录"
                      : "暂无单据明细"
                  }
                />
              )
            }}
            scroll={{ x: 1100 }}
          />
        </>
      )
    },
    {
      key: "serialNumbers",
      label: `盘点序列号 (${serialNumbers.length})`,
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

          <Table<ITransactionOrderSerialNumber>
            rowKey="Id"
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
                      : "暂无交易序列号"
                  }
                />
              )
            }}
            scroll={{ x: 650 }}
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
      title={`交易单据详情 #${order?.Id || orderId || ""}`}
      open={open}
      onCancel={onClose}
      width={900}
      destroyOnHidden
      footer={null}
    >
      <div style={{ marginTop: 20 }}>
        {loading ? (
          <div style={{ padding: "80px 0", textAlign: "center" }}>
            <Text type="secondary">正在加载单据详情...</Text>
          </div>
        ) : !order ? (
          <Empty
            description="无法获取交易单据详情"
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
