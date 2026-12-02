import { useEffect, useMemo, useState } from "react";

import {
  Descriptions,
  Empty,
  Input,
  Modal,
  Table,
  Tabs,
  Tag,
  Typography
} from "antd";

import type { TableColumnsType } from "antd";

import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  SearchOutlined
} from "@ant-design/icons";

import dayjs from "dayjs";

import type {
  InventoryCountingDto,
  InventoryCountingDetailDto,
  InventoryCountingSerialNumberDto
} from "src/types/inventory-counting";

// ----------------------------------------------------------------------

const {  Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------

interface InventoryCountingDetailModalProps {
  open: boolean;
  counting: InventoryCountingDto | null;
  onClose: () => void;
}

// ----------------------------------------------------------------------

export default function InventoryCountingDetailModal({
  open,
  counting,
  onClose
}: InventoryCountingDetailModalProps) {
  // 商品明细搜索与分页
  const [detailKeyword, setDetailKeyword] = useState("");
  const [detailPage, setDetailPage] = useState(1);
  const [detailPageSize, setDetailPageSize] = useState(DEFAULT_PAGE_SIZE);

  // 序列号搜索与分页
  const [serialKeyword, setSerialKeyword] = useState("");
  const [serialPage, setSerialPage] = useState(1);
  const [serialPageSize, setSerialPageSize] = useState(DEFAULT_PAGE_SIZE);

  // --------------------------------------------------------------------
  // 弹窗关闭或切换盘点单时重置搜索和分页
  // --------------------------------------------------------------------

  useEffect(() => {
    if (!open) {
      setDetailKeyword("");
      setDetailPage(1);
      setDetailPageSize(DEFAULT_PAGE_SIZE);

      setSerialKeyword("");
      setSerialPage(1);
      setSerialPageSize(DEFAULT_PAGE_SIZE);
    }
  }, [open]);

  useEffect(() => {
    setDetailKeyword("");
    setDetailPage(1);
    setSerialKeyword("");
    setSerialPage(1);
  }, [counting?.Id]);

  // --------------------------------------------------------------------
  // 商品明细过滤
  // --------------------------------------------------------------------

  const details = useMemo(() => {
    const keyword = detailKeyword.trim().toLowerCase();

    const data = counting?.InventoryCountingDetails || [];

    if (!keyword) {
      return data;
    }

    return data.filter(
      (item) =>
        item.ItemCode?.toLowerCase().includes(keyword) ||
        item.ItemName?.toLowerCase().includes(keyword)
    );
  }, [counting, detailKeyword]);

  // --------------------------------------------------------------------
  // 序列号过滤
  // --------------------------------------------------------------------

  const serialNumbers = useMemo(() => {
    const keyword = serialKeyword.trim().toLowerCase();

    const data = counting?.InventoryCountingSerialNumbers || [];

    if (!keyword) {
      return data;
    }

    return data.filter(
      (item) =>
        item.SN?.toLowerCase().includes(keyword) ||
        item.ItemCode?.toLowerCase().includes(keyword) ||
        item.ItemName?.toLowerCase().includes(keyword)
    );
  }, [counting, serialKeyword]);

  // --------------------------------------------------------------------
  // 商品明细列
  // --------------------------------------------------------------------

  const detailColumns: TableColumnsType<InventoryCountingDetailDto> = [
    {
      title: "商品编码",
      dataIndex: "ItemCode",
      key: "ItemCode",
      width: 180
    },
    {
      title: "商品名称",
      dataIndex: "ItemName",
      key: "ItemName"
    },
    {
      title: "盘点数量",
      dataIndex: "Quantity",
      key: "Quantity",
      width: 120,
      align: "right",
      render: (value: number) => <Text strong>{value}</Text>
    }
  ];

  // --------------------------------------------------------------------
  // 序列号列
  // --------------------------------------------------------------------

  const serialColumns: TableColumnsType<InventoryCountingSerialNumberDto> = [
    {
      title: "序列号",
      dataIndex: "SN",
      key: "SN",
      width: 190,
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
      title: "商品编码",
      dataIndex: "ItemCode",
      key: "ItemCode",
      width: 160
    },
    {
      title: "商品名称",
      dataIndex: "ItemName",
      key: "ItemName"
    }
  ];

  // --------------------------------------------------------------------
  // 未选择盘点单
  // --------------------------------------------------------------------

  if (!counting) {
    return null;
  }

  // --------------------------------------------------------------------
  // Tabs
  // --------------------------------------------------------------------

  const tabItems = [
    {
      key: "details",
      label: `盘点商品明细 (${counting.InventoryCountingDetails?.length || 0})`,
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
              placeholder="搜索商品编码 / 商品名称"
              prefix={<SearchOutlined />}
              style={{ width: 280 }}
            />
          </div>

          <Table<InventoryCountingDetailDto>
            rowKey="Id"
            size="small"
            columns={detailColumns}
            dataSource={details}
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
              emptyText: <Empty description="暂无商品明细" />
            }}
            scroll={{ x: 600 }}
          />
        </>
      )
    },
    {
      key: "serialNumbers",
      label: `盘点序列号 (${counting.InventoryCountingSerialNumbers?.length || 0})`,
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
              placeholder="搜索序列号 / 商品编码 / 商品名称"
              prefix={<SearchOutlined />}
              style={{ width: 320 }}
            />
          </div>

          <Table<InventoryCountingSerialNumberDto>
            rowKey="Id"
            size="small"
            columns={serialColumns}
            dataSource={serialNumbers}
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
              emptyText: <Empty description="暂无盘点序列号" />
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
      title={`盘点单详情 #${counting.Id}`}
      open={open}
      onCancel={onClose}
      footer={null}
      width={900}
      destroyOnHidden
    >
      <div style={{ marginTop: 20 }}>
        <Descriptions
          bordered
          column={2}
          size="small"
          style={{ marginBottom: 24 }}
        >
          <Descriptions.Item label="盘点单号">{counting.Id}</Descriptions.Item>

          <Descriptions.Item label="组织">{counting.OrgCode}</Descriptions.Item>

          <Descriptions.Item label="库位">
            {counting.Location}
          </Descriptions.Item>

          <Descriptions.Item label="创建人">
            {counting.CreatedBy || "-"}
          </Descriptions.Item>

          <Descriptions.Item label="创建时间">
            {counting.CreatedDate
              ? dayjs(counting.CreatedDate).format("YYYY-MM-DD HH:mm:ss")
              : "-"}
          </Descriptions.Item>

          <Descriptions.Item label="审批状态">
            {counting.ApprovedOn ? (
              <Tag color="success" icon={<CheckCircleOutlined />}>
                已审批
              </Tag>
            ) : (
              <Tag color="warning" icon={<ClockCircleOutlined />}>
                待审批
              </Tag>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="审批人">
            {counting.ApprovedBy || "-"}
          </Descriptions.Item>

          <Descriptions.Item label="审批时间">
            {counting.ApprovedOn
              ? dayjs(counting.ApprovedOn).format("YYYY-MM-DD HH:mm:ss")
              : "-"}
          </Descriptions.Item>
        </Descriptions>

        <Tabs items={tabItems} />
      </div>
    </Modal>
  );
}
