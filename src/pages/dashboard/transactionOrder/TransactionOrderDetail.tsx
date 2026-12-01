import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Alert,
  Button,
  Card,
  Descriptions,
  Empty,
  Input,
  Modal,
  Space,
  Spin,
  Table,
  Tabs,
  Tag,
  Typography,
  message
} from "antd";

import type { TableColumnsType } from "antd";

import {
  BarcodeOutlined,
  FileTextOutlined,
  InboxOutlined,
  SearchOutlined
} from "@ant-design/icons";

import dayjs from "dayjs";

import { getTransactionOrder } from "src/api/transaction-order";

import { getErrorMessage } from "src/lib/error";

import type {
  ITransactionOrderItem,
  ITransactionOrderDetail as ITransactionOrderDetailItem,
  ITransactionOrderSerialNumber
} from "src/types/transaction-order";

// ----------------------------------------------------------------------

const { Text, Title } = Typography;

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

const renderText = (value?: string | null) => {
  return value ? value : <Text type="secondary">-</Text>;
};

const includesKeyword = (
  values: (string | null | undefined)[],
  keyword: string
) => {
  return values.some((value) => value?.toLowerCase().includes(keyword));
};

// ----------------------------------------------------------------------
// 通用样式常量（大厂克制风格）
// ----------------------------------------------------------------------

const TABULAR_NUM_STYLE: React.CSSProperties = {
  fontVariantNumeric: "tabular-nums"
};

const SECTION_CARD_STYLE: React.CSSProperties = {
  borderRadius: 8,
  boxShadow: "0 1px 2px rgba(0, 0, 0, 0.03)"
};

// ======================================================================

export default function TransactionOrderDetail({
  open,
  orderId,
  onClose
}: TransactionOrderDetailProps) {
  const [order, setOrder] = useState<ITransactionOrderItem>();
  const [loading, setLoading] = useState(false);

  const [detailKeyword, setDetailKeyword] = useState("");
  const [serialKeyword, setSerialKeyword] = useState("");

  // ----------------------------------------------------------------------
  // 加载交易单据详情
  // ----------------------------------------------------------------------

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

  // ----------------------------------------------------------------------
  // 弹窗打开时重置并加载数据
  // ----------------------------------------------------------------------

  useEffect(() => {
    if (!open || !orderId) {
      return;
    }

    setOrder(undefined);
    setDetailKeyword("");
    setSerialKeyword("");

    void fetchDetail();
  }, [open, orderId, fetchDetail]);

  // ----------------------------------------------------------------------
  // 单据明细及序列号
  // ----------------------------------------------------------------------

  const details = useMemo(
    () => order?.TransactionOrderDetails || [],
    [order?.TransactionOrderDetails]
  );

  const serialNumbers = useMemo(
    () => order?.TransactionOrderSerialNumbers || [],
    [order?.TransactionOrderSerialNumbers]
  );

  const filteredDetails = useMemo(() => {
    const keyword = detailKeyword.trim().toLowerCase();
    if (!keyword) {
      return details;
    }

    return details.filter((item) =>
      includesKeyword(
        [
          item.ItemCode,
          item.ItemName,
          item.SrcDocNo,
          item.SrcDocLineNo,
          item.Description
        ],
        keyword
      )
    );
  }, [details, detailKeyword]);

  const filteredSerialNumbers = useMemo(() => {
    const keyword = serialKeyword.trim().toLowerCase();
    if (!keyword) {
      return serialNumbers;
    }

    return serialNumbers.filter((item) =>
      includesKeyword([item.SN, item.ItemCode, item.ItemName], keyword)
    );
  }, [serialNumbers, serialKeyword]);

  // ----------------------------------------------------------------------
  // 表格列定义
  // ----------------------------------------------------------------------

  const detailColumns: TableColumnsType<ITransactionOrderDetailItem> = useMemo(
    () => [
      {
        title: "物料编码",
        dataIndex: "ItemCode",
        key: "ItemCode",
        width: 168,
        fixed: "left",
        render: (value: string) =>
          value ? (
            <Text strong copyable={{ text: value }} style={TABULAR_NUM_STYLE}>
              {value}
            </Text>
          ) : (
            <Text type="secondary">-</Text>
          )
      },
      {
        title: "物料名称",
        dataIndex: "ItemName",
        key: "ItemName",
        width: 240,
        ellipsis: true,
        render: (value: string) => renderText(value)
      },
      {
        title: "数量",
        dataIndex: "Quantity",
        key: "Quantity",
        width: 120,
        align: "right",
        render: (value: number) => (
          <Text strong style={TABULAR_NUM_STYLE}>
            {value !== undefined && value !== null
              ? value.toLocaleString()
              : "-"}
          </Text>
        )
      },
      {
        title: "来源单据",
        dataIndex: "SrcDocNo",
        key: "SrcDocNo",
        width: 180,
        ellipsis: true,
        render: (value: string) =>
          value ? (
            <Text style={TABULAR_NUM_STYLE}>{value}</Text>
          ) : (
            <Text type="secondary">-</Text>
          )
      },
      {
        title: "来源行号",
        dataIndex: "SrcDocLineNo",
        key: "SrcDocLineNo",
        width: 110,
        align: "center",
        render: (value: string) =>
          value ? (
            <Text style={TABULAR_NUM_STYLE}>{value}</Text>
          ) : (
            <Text type="secondary">-</Text>
          )
      },
      {
        title: "说明",
        dataIndex: "Description",
        key: "Description",
        width: 240,
        ellipsis: true,
        render: (value: string) => renderText(value)
      },
      {
        title: "创建时间",
        dataIndex: "CreatedOn",
        key: "CreatedOn",
        width: 180,
        render: (value?: string | null) => (
          <Text type="secondary" style={TABULAR_NUM_STYLE}>
            {formatDate(value)}
          </Text>
        )
      }
    ],
    []
  );

  const serialColumns: TableColumnsType<ITransactionOrderSerialNumber> =
    useMemo(
      () => [
        {
          title: "序列号 (SN)",
          dataIndex: "SN",
          key: "SN",
          width: 240,
          render: (value: string) =>
            value ? (
              <Text strong copyable={{ text: value }} style={TABULAR_NUM_STYLE}>
                {value}
              </Text>
            ) : (
              <Text type="secondary">-</Text>
            )
        },
        {
          title: "物料编码",
          dataIndex: "ItemCode",
          key: "ItemCode",
          width: 180,
          render: (value: string) =>
            value ? (
              <Text style={TABULAR_NUM_STYLE}>{value}</Text>
            ) : (
              <Text type="secondary">-</Text>
            )
        },
        {
          title: "物料名称",
          dataIndex: "ItemName",
          key: "ItemName",
          ellipsis: true,
          render: (value: string) => renderText(value)
        }
      ],
      []
    );

  // ----------------------------------------------------------------------
  // 单据基本信息
  // ----------------------------------------------------------------------

  const renderSummary = () => {
    if (!order) {
      return null;
    }

    return (
      <Card
        variant="borderless"
        style={SECTION_CARD_STYLE}
        styles={{ body: { padding: "20px 24px" } }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16
          }}
        >
          <Space size={8}>
            <FileTextOutlined style={{ color: "#1677ff", fontSize: 16 }} />
            <Title level={5} style={{ margin: 0 }}>
              单据基本信息
            </Title>
          </Space>

          <Text type="secondary" style={{ fontSize: 12, ...TABULAR_NUM_STYLE }}>
            单据 ID：
            <Text copyable style={{ fontSize: 12 }}>
              {String(order.Id)}
            </Text>
          </Text>
        </div>

        <Descriptions
          column={{
            xs: 1,
            sm: 2,
            md: 3,
            xl: 4
          }}
          bordered
          size="small"
          styles={{
            label: {
              backgroundColor: "#fafafa",
              color: "#595959",
              width: 108,
              fontWeight: 400
            },
            content: {
              backgroundColor: "#ffffff"
            }
          }}
        >
          <Descriptions.Item label="单据编号">
            {order.DocNo ? (
              <Text strong copyable style={TABULAR_NUM_STYLE}>
                {order.DocNo}
              </Text>
            ) : (
              <Text type="secondary">-</Text>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="预约单号">
            {order.AppointmentNo ? (
              <Text style={TABULAR_NUM_STYLE}>{order.AppointmentNo}</Text>
            ) : (
              <Text type="secondary">-</Text>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="组织代码">
            {order.OrgCode ? (
              <Tag bordered={false} style={{ margin: 0 }}>
                {order.OrgCode}
              </Tag>
            ) : (
              <Text type="secondary">-</Text>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="仓库代码">
            {order.WhsCode ? (
              <Tag color="geekblue" bordered={false} style={{ margin: 0 }}>
                {order.WhsCode}
              </Tag>
            ) : (
              <Text type="secondary">-</Text>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="客户编码">
            {order.CustomerCode ? (
              <Text style={TABULAR_NUM_STYLE}>{order.CustomerCode}</Text>
            ) : (
              <Text type="secondary">-</Text>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="客户名称">
            {renderText(order.CustomerName)}
          </Descriptions.Item>

          <Descriptions.Item label="供应商编码">
            {order.SupplierCode ? (
              <Text style={TABULAR_NUM_STYLE}>{order.SupplierCode}</Text>
            ) : (
              <Text type="secondary">-</Text>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="供应商名称">
            {renderText(order.SupplierName)}
          </Descriptions.Item>

          <Descriptions.Item label="创建人">
            {renderText(order.CreatedBy)}
          </Descriptions.Item>

          <Descriptions.Item
            label="创建时间"
            span={{ xs: 1, sm: 2, md: 2, xl: 3 }}
          >
            <Text type="secondary" style={TABULAR_NUM_STYLE}>
              {formatDate(order.CreateDate)}
            </Text>
          </Descriptions.Item>

          <Descriptions.Item label="备注" span={{ xs: 1, sm: 2, md: 3, xl: 4 }}>
            <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
              {renderText(order.Comments)}
            </div>
          </Descriptions.Item>
        </Descriptions>
      </Card>
    );
  };

  // ----------------------------------------------------------------------
  // Tabs
  // ----------------------------------------------------------------------

  const renderTabBadge = (count: number) => (
    <Tag
      color={count > 0 ? "blue" : "default"}
      bordered={false}
      style={{
        marginInlineStart: 2,
        marginInlineEnd: 0,
        borderRadius: 10,
        paddingInline: 7,
        ...TABULAR_NUM_STYLE
      }}
    >
      {count}
    </Tag>
  );

  const tabItems = [
    {
      key: "details",
      label: (
        <Space size={6}>
          <InboxOutlined />
          <span>单据明细</span>
          {renderTabBadge(details.length)}
        </Space>
      ),
      children: (
        <Card
          variant="borderless"
          style={SECTION_CARD_STYLE}
          styles={{ body: { padding: "20px 24px" } }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
              gap: 12,
              flexWrap: "wrap"
            }}
          >
            <Space align="baseline" size={10}>
              <Title level={5} style={{ margin: 0 }}>
                商品明细
              </Title>
              {detailKeyword.trim() && (
                <Text type="secondary" style={{ fontSize: 12 }}>
                  匹配 {filteredDetails.length} / {details.length} 条
                </Text>
              )}
            </Space>

            <Input
              prefix={<SearchOutlined style={{ color: "#8c8c8c" }} />}
              placeholder="搜索物料编码、名称、来源单据..."
              allowClear
              value={detailKeyword}
              onChange={(e) => setDetailKeyword(e.target.value)}
              style={{
                width: 300,
                maxWidth: "100%"
              }}
            />
          </div>

          <Table<ITransactionOrderDetailItem>
            rowKey="Id"
            size="middle"
            columns={detailColumns}
            dataSource={filteredDetails}
            scroll={{ x: 1260 }}
            pagination={
              filteredDetails.length > 10
                ? {
                    pageSize: 10,
                    showSizeChanger: true,
                    pageSizeOptions: [10, 20, 50],
                    showTotal: (total) => `共 ${total} 条`
                  }
                : false
            }
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={
                    detailKeyword.trim()
                      ? "没有找到匹配的明细记录"
                      : "暂无单据明细"
                  }
                />
              )
            }}
          />
        </Card>
      )
    },
    {
      key: "serialNumbers",
      label: (
        <Space size={6}>
          <BarcodeOutlined />
          <span>序列号</span>
          {renderTabBadge(serialNumbers.length)}
        </Space>
      ),
      children: (
        <Card
          variant="borderless"
          style={SECTION_CARD_STYLE}
          styles={{ body: { padding: "20px 24px" } }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
              gap: 12,
              flexWrap: "wrap"
            }}
          >
            <Space align="baseline" size={10}>
              <Title level={5} style={{ margin: 0 }}>
                产品序列号
              </Title>
              {serialKeyword.trim() && (
                <Text type="secondary" style={{ fontSize: 12 }}>
                  匹配 {filteredSerialNumbers.length} / {serialNumbers.length}{" "}
                  条
                </Text>
              )}
            </Space>

            <Input
              prefix={<SearchOutlined style={{ color: "#8c8c8c" }} />}
              placeholder="搜索序列号、物料编码、名称..."
              allowClear
              value={serialKeyword}
              onChange={(e) => setSerialKeyword(e.target.value)}
              style={{
                width: 300,
                maxWidth: "100%"
              }}
            />
          </div>

          <Table<ITransactionOrderSerialNumber>
            rowKey="Id"
            size="middle"
            columns={serialColumns}
            dataSource={filteredSerialNumbers}
            scroll={{ x: 680 }}
            pagination={
              filteredSerialNumbers.length > 10
                ? {
                    pageSize: 10,
                    showSizeChanger: true,
                    pageSizeOptions: [10, 20, 50],
                    showTotal: (total) => `共 ${total} 条`
                  }
                : false
            }
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={
                    serialKeyword.trim() ? "没有找到匹配的序列号" : "暂无序列号"
                  }
                />
              )
            }}
          />
        </Card>
      )
    }
  ];

  // ----------------------------------------------------------------------
  // Render
  // ----------------------------------------------------------------------

  return (
    <Modal
      title={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            paddingRight: 24
          }}
        >
          <FileTextOutlined style={{ color: "#1677ff", fontSize: 18 }} />
          <span style={{ fontWeight: 600 }}>交易单据详情</span>
          {order?.DocNo && (
            <Tag
              bordered={false}
              style={{
                margin: 0,
                backgroundColor: "#f0f5ff",
                color: "#1677ff",
                fontWeight: 500,
                ...TABULAR_NUM_STYLE
              }}
            >
              {order.DocNo}
            </Tag>
          )}
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end"
          }}
        >
          <Button type="primary" ghost onClick={onClose}>
            关闭
          </Button>
        </div>
      }
      width={1220}
      centered
      destroyOnHidden
      styles={{
        header: {
          marginBottom: 0,
          padding: "16px 24px",
          borderBottom: "1px solid #f0f0f0"
        },
        body: {
          backgroundColor: "#f5f7fa",
          maxHeight: "76vh",
          overflowY: "auto",
          padding: "20px 24px"
        },
        footer: {
          marginTop: 0,
          padding: "12px 24px",
          backgroundColor: "#ffffff",
          borderTop: "1px solid #f0f0f0"
        }
      }}
    >
      {loading ? (
        <div
          style={{
            minHeight: 340,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            backgroundColor: "#ffffff",
            borderRadius: 8
          }}
        >
          <Spin size="large" />
          <Text type="secondary" style={{ fontSize: 13 }}>
            正在加载单据详情...
          </Text>
        </div>
      ) : !order ? (
        <div
          style={{
            backgroundColor: "#ffffff",
            borderRadius: 8,
            padding: 24
          }}
        >
          <Alert
            type="error"
            showIcon
            message="交易单据不存在"
            description="无法获取该交易单据，可能已被删除或当前用户无权查看。"
          />
        </div>
      ) : (
        <Space direction="vertical" size={16} style={{ width: "100%" }}>
          {renderSummary()}

          <Tabs
            defaultActiveKey="details"
            items={tabItems}
            style={{ marginTop: 2 }}
          />
        </Space>
      )}
    </Modal>
  );
}
