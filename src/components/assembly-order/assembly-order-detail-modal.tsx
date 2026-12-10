import { useMemo, useState } from "react";

import {
  Descriptions,
  Empty,
  Input,
  Modal,
  Table,
  Tabs,
  Typography
} from "antd";

import type { TableColumnsType } from "antd";

import { SearchOutlined } from "@ant-design/icons";

import dayjs from "dayjs";

import type {
  AssemblyOrderDto,
  AssemblyOrderDetailDto
} from "src/types/assembly-order";

// ----------------------------------------------------------------------

const { Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm:ss";

// ----------------------------------------------------------------------
// Props
// ----------------------------------------------------------------------

interface AssemblyOrderDetailProps {
  open: boolean;
  order?: AssemblyOrderDto;
  onClose: () => void;
}

// ----------------------------------------------------------------------
// 工具函数
// ----------------------------------------------------------------------

const formatDate = (value?: string | null) => {
  return value ? dayjs(value).format(DATE_TIME_FORMAT) : "-";
};

// ----------------------------------------------------------------------

export default function AssemblyOrderDetailModal({
  open,
  order,
  onClose
}: AssemblyOrderDetailProps) {
  // --------------------------------------------------------------------
  // State
  // --------------------------------------------------------------------

  const [detailKeyword, setDetailKeyword] = useState("");

  const [detailPage, setDetailPage] = useState(1);

  const [detailPageSize, setDetailPageSize] = useState(DEFAULT_PAGE_SIZE);

  // --------------------------------------------------------------------
  // 装配明细
  // --------------------------------------------------------------------

  const details = useMemo(
    () => order?.AssemblyOrderDetails || [],
    [order?.AssemblyOrderDetails]
  );

  // --------------------------------------------------------------------
  // 明细搜索
  // --------------------------------------------------------------------

  const filteredDetails = useMemo(() => {
    const keyword = detailKeyword.trim().toLowerCase();

    if (!keyword) {
      return details;
    }

    return details.filter((item) =>
      [String(item.SerialNumberId), item.ItemCode, item.ItemName].some(
        (value) => value?.toLowerCase().includes(keyword)
      )
    );
  }, [details, detailKeyword]);

  // --------------------------------------------------------------------
  // 装配明细列
  // --------------------------------------------------------------------

  const detailColumns: TableColumnsType<AssemblyOrderDetailDto> = [
    {
      title: "序列号 ID",
      dataIndex: "SerialNumberId",
      key: "SerialNumberId",
      width: 160,
      render: (value: number) => (
        <Text strong copyable={{ text: String(value) }}>
          {value}
        </Text>
      )
    },
    {
      title: "物料编码",
      dataIndex: "ItemCode",
      key: "ItemCode",
      width: 200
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
        <Descriptions.Item label="装配单 ID">{order.Id}</Descriptions.Item>      

        <Descriptions.Item label="创建时间" span={2}>
          {formatDate(order.CreatedOn)}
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
      label: `装配明细 (${details.length})`,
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
              placeholder="搜索序列号 ID / 物料编码 / 名称"
              prefix={<SearchOutlined />}
              style={{ width: 320, maxWidth: "100%" }}
            />
          </div>

          <Table<AssemblyOrderDetailDto>
            rowKey="SerialNumberId"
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
                      ? "没有找到匹配的装配明细"
                      : "暂无装配明细"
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
      title={`装配单详情 #${order?.Id || ""}`}
      open={open}
      onCancel={onClose}
      width={900}
      destroyOnHidden
      footer={null}
    >
      <div style={{ marginTop: 20 }}>
        {!order ? (
          <Empty
            description="无法获取装配单详情"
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
