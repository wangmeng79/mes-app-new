import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  Descriptions,
  Empty,
  Input,
  Modal,
  Table,
  Typography,
  message
} from "antd";

import type { TableColumnsType } from "antd";

import { SearchOutlined } from "@ant-design/icons";

import dayjs from "dayjs";

import { getInventorySerialNumbers } from "src/api/location-inventory";

import { getErrorMessage } from "src/lib/error";

import type {
  IInventorySerialNumber,
  ILocationInventoryItem
} from "src/types/location-inventory";

// ----------------------------------------------------------------------

const { Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------
// Props
// ----------------------------------------------------------------------

interface LocationInventorySerialNumberModalProps {
  open: boolean;
  inventory?: ILocationInventoryItem;
  onClose: () => void;
}

// ----------------------------------------------------------------------
// 日期格式化
// ----------------------------------------------------------------------

const formatDate = (value?: string | null) => {
  if (!value) return "-";

  const date = dayjs(value);

  return date.isValid() ? date.format("YYYY-MM-DD HH:mm:ss") : "-";
};

// ----------------------------------------------------------------------

export default function LocationInventorySerialNumberModal({
  open,
  inventory,
  onClose
}: LocationInventorySerialNumberModalProps) {
  const [serialNumbers, setSerialNumbers] = useState<IInventorySerialNumber[]>(
    []
  );

  const [loading, setLoading] = useState(false);

  const [keyword, setKeyword] = useState("");

  const [pageIndex, setPageIndex] = useState(1);

  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  // 防止旧请求覆盖新请求
  const requestIdRef = useRef(0);

  // --------------------------------------------------------------------
  // 查询序列号
  // --------------------------------------------------------------------

  const fetchSerialNumbers = useCallback(async () => {
    if (!inventory?.Id) {
      setSerialNumbers([]);
      return;
    }

    const requestId = ++requestIdRef.current;

    setLoading(true);

    try {
      const result = await getInventorySerialNumbers(inventory.Id);

      if (requestId !== requestIdRef.current) {
        return;
      }

      setSerialNumbers(result || []);
    } catch (error) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      message.error(getErrorMessage(error));

      setSerialNumbers([]);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [inventory?.Id]);

  // --------------------------------------------------------------------
  // 弹窗打开、关闭及库存切换
  // --------------------------------------------------------------------

  useEffect(() => {
    if (!open || !inventory?.Id) {
      requestIdRef.current++;

      setSerialNumbers([]);
      setKeyword("");
      setPageIndex(1);
      setPageSize(DEFAULT_PAGE_SIZE);
      setLoading(false);

      return;
    }

    setSerialNumbers([]);
    setKeyword("");
    setPageIndex(1);
    setPageSize(DEFAULT_PAGE_SIZE);

    void fetchSerialNumbers();

    return () => {
      requestIdRef.current++;
    };
  }, [open, inventory?.Id, fetchSerialNumbers]);

  // --------------------------------------------------------------------
  // 搜索过滤
  // --------------------------------------------------------------------

  const filteredSerialNumbers = useMemo(() => {
    const value = keyword.trim().toLowerCase();

    if (!value) {
      return serialNumbers;
    }

    return serialNumbers.filter((item) =>
      [item.Sn, item.ItemCode, item.ItemName].some((field) =>
        field?.toLowerCase().includes(value)
      )
    );
  }, [serialNumbers, keyword]);

  // --------------------------------------------------------------------
  // 表格列
  // --------------------------------------------------------------------

  const columns: TableColumnsType<IInventorySerialNumber> = [
    {
      title: "序号",
      key: "index",
      width: 70,
      align: "center",
      render: (_value, _record, index) => (pageIndex - 1) * pageSize + index + 1
    },
    {
      title: "序列号",
      dataIndex: "Sn",
      key: "Sn",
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
      width: 160
    },
    {
      title: "物料名称",
      dataIndex: "ItemName",
      key: "ItemName",
      width: 200,
      ellipsis: true
    },
    {
      title: "创建时间",
      dataIndex: "CreatedOn",
      key: "CreatedOn",
      width: 180,
      render: (value?: string | null) => formatDate(value)
    },
    {
      title: "装箱日期",
      dataIndex: "PackingDate",
      key: "PackingDate",
      width: 180,
      render: (value?: string | null) => formatDate(value)
    }
  ];

  // --------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------

  return (
    <Modal
      title="库存序列号明细"
      open={open}
      onCancel={onClose}
      width={1000}
      destroyOnHidden
      footer={null}
    >
      <div style={{ marginTop: 20 }}>
        {/* 库存基本信息 */}

        {inventory && (
          <Descriptions
            bordered
            size="small"
            column={2}
            style={{ marginBottom: 20 }}
          >
            <Descriptions.Item label="组织编码">
              {inventory.OrgCode || "-"}
            </Descriptions.Item>

            <Descriptions.Item label="库位编码">
              {inventory.LocationCode || "-"}
            </Descriptions.Item>

            <Descriptions.Item label="库位名称">
              {inventory.LocationName || "-"}
            </Descriptions.Item>

            <Descriptions.Item label="物料编码">
              {inventory.ItemCode || "-"}
            </Descriptions.Item>

            <Descriptions.Item label="物料名称">
              {inventory.ItemName || "-"}
            </Descriptions.Item>

            <Descriptions.Item label="库存数量">
              <Text strong>{inventory.Quantity.toLocaleString("zh-CN")}</Text>
            </Descriptions.Item>

            <Descriptions.Item label="预留数量">
              <Text type="warning">
                {inventory.ReservedQty.toLocaleString("zh-CN")}
              </Text>
            </Descriptions.Item>

            <Descriptions.Item label="可用数量">
              <Text type="success">
                {inventory.AvailableQty.toLocaleString("zh-CN")}
              </Text>
            </Descriptions.Item>
          </Descriptions>
        )}

        {/* 序列号查询 */}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16
          }}
        >
          <Text strong>序列号列表（{filteredSerialNumbers.length}）</Text>

          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索序列号 / 物料编码 / 物料名称"
            value={keyword}
            onChange={(event) => {
              setKeyword(event.target.value);
              setPageIndex(1);
            }}
            style={{ width: 320, maxWidth: "100%" }}
          />
        </div>

        {/* 序列号表格 */}

        <Table<IInventorySerialNumber>
          rowKey="Id"
          size="small"
          bordered
          columns={columns}
          dataSource={filteredSerialNumbers}
          loading={loading}
          scroll={{ x: 1050 }}
          pagination={{
            current: pageIndex,
            pageSize,
            total: filteredSerialNumbers.length,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50, 100],
            showTotal: (total) => `共 ${total} 条`,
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
                  loading
                    ? "正在加载序列号..."
                    : keyword.trim()
                      ? "没有找到匹配的序列号"
                      : "该库存暂无序列号"
                }
              />
            )
          }}
        />
      </div>
    </Modal>
  );
}
