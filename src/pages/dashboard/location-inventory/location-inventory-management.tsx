import { useCallback, useEffect, useRef, useState } from "react";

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

import type { TableColumnsType, TablePaginationConfig } from "antd";

import {
  DatabaseOutlined,
  EnvironmentOutlined,
  ReloadOutlined,
  SearchOutlined,
  UnorderedListOutlined
} from "@ant-design/icons";

import { getLocationInventories } from "src/api/location-inventory";

import { getErrorMessage } from "src/lib/error";

import type {
  ILocationInventoryItem,
  ILocationInventoryQuery
} from "src/types/location-inventory";
import LocationInventorySerialNumberModal from "./location-inventory-serial-number-modal";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------
// 查询条件
// ----------------------------------------------------------------------

type LocationInventoryFilters = {
  OrgCode: string;
  LocationCode: string;
  LocationName: string;
  ItemCode: string;
  ItemName: string;
};

const INITIAL_FILTERS: LocationInventoryFilters = {
  OrgCode: "",
  LocationCode: "",
  LocationName: "",
  ItemCode: "",
  ItemName: ""
};

// ----------------------------------------------------------------------
// 数量格式化
// ----------------------------------------------------------------------

const formatQuantity = (value: number) => {
  return Number(value ?? 0).toLocaleString("zh-CN", {
    maximumFractionDigits: 4
  });
};

// ----------------------------------------------------------------------

export default function LocationInventoryManagement() {
  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [inventories, setInventories] = useState<ILocationInventoryItem[]>([]);
  const [loading, setLoading] = useState(false);

  // 序列号明细弹窗
  const [serialModalOpen, setSerialModalOpen] = useState(false);

  const [selectedInventory, setSelectedInventory] =
    useState<ILocationInventoryItem>();

  // 编辑中的查询条件
  const [filters, setFilters] = useState<LocationInventoryFilters>({
    ...INITIAL_FILTERS
  });

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] = useState<LocationInventoryFilters>({
    ...INITIAL_FILTERS
  });

  // 查询触发标识，支持相同条件重复查询
  const [searchKey, setSearchKey] = useState(0);

  // 请求序号，防止旧请求覆盖新请求
  const requestIdRef = useRef(0);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // ----------------------------------------------------------------------
  // 更新查询条件
  // ----------------------------------------------------------------------

  const updateFilter = <K extends keyof LocationInventoryFilters>(
    key: K,
    value: LocationInventoryFilters[K]
  ) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  // ----------------------------------------------------------------------
  // 查询库位库存
  // ----------------------------------------------------------------------

  const fetchLocationInventories = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    setLoading(true);

    try {
      const params: ILocationInventoryQuery = {
        pageIndex,
        pageSize,

        orgCode: queryFilters.OrgCode.trim(),

        locationCode: queryFilters.LocationCode.trim() || undefined,

        locationName: queryFilters.LocationName.trim() || undefined,

        itemCode: queryFilters.ItemCode.trim() || undefined,

        itemName: queryFilters.ItemName.trim() || undefined
      };

      const result = await getLocationInventories(params);

      // 只允许最后一次请求更新页面
      if (requestId !== requestIdRef.current) {
        return;
      }

      if (!result.Success) {
        throw new Error(result.Message || "查询库位库存失败");
      }

      setInventories(result.LocationInventories || []);
      setTotal(result.TotalCount || 0);
    } catch (error) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      message.error(getErrorMessage(error));

      setInventories([]);
      setTotal(0);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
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
      // 使之前尚未完成的请求失效
      requestIdRef.current++;

      setInventories([]);
      setTotal(0);
      setLoading(false);

      return;
    }

    const timer = window.setTimeout(() => {
      void fetchLocationInventories();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchLocationInventories, searchKey, queryFilters]);

  // ----------------------------------------------------------------------
  // 查询
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    // 组织编码为必填条件
    if (!filters.OrgCode.trim()) {
      message.warning("请输入组织编码");
      return;
    }

    const nextFilters: LocationInventoryFilters = {
      OrgCode: filters.OrgCode.trim(),
      LocationCode: filters.LocationCode.trim(),
      LocationName: filters.LocationName.trim(),
      ItemCode: filters.ItemCode.trim(),
      ItemName: filters.ItemName.trim()
    };

    setFilters(nextFilters);
    setQueryFilters(nextFilters);

    // 查询时回到第一页
    setPageIndex(1);

    // 支持相同条件重复查询
    setSearchKey((prev) => prev + 1);
  };

  // ----------------------------------------------------------------------
  // 重置
  // ----------------------------------------------------------------------

  const handleReset = () => {
    const emptyFilters = { ...INITIAL_FILTERS };

    // 使正在执行的旧请求失效
    requestIdRef.current++;

    setFilters(emptyFilters);
    setQueryFilters(emptyFilters);

    setPageIndex(1);
    setPageSize(DEFAULT_PAGE_SIZE);

    setSearchKey((prev) => prev + 1);

    setInventories([]);
    setTotal(0);
    setLoading(false);
  };

  const handleOpenSerialNumbers = (record: ILocationInventoryItem) => {
    setSelectedInventory(record);
    setSerialModalOpen(true);
  };

  const handleCloseSerialNumbers = () => {
    setSerialModalOpen(false);
    setSelectedInventory(undefined);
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

  const columns: TableColumnsType<ILocationInventoryItem> = [
    {
      title: "组织编码",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 110,
      render: (value: string) => <Text type="secondary">{value}</Text>
    },

    {
      title: "库位编码",
      dataIndex: "LocationCode",
      key: "LocationCode",
      width: 150,
      render: (value: string) => (
        <Space size={8}>
          <EnvironmentOutlined style={{ color: "#1677ff" }} />
          <Text strong>{value}</Text>
        </Space>
      )
    },

    {
      title: "库位名称",
      dataIndex: "LocationName",
      key: "LocationName",
      width: 160,
      render: (value: string) =>
        value ? <Text>{value}</Text> : <Text type="secondary">暂无名称</Text>
    },

    {
      title: "物料编码",
      dataIndex: "ItemCode",
      key: "ItemCode",
      width: 180,
      render: (value: string) => <Text strong>{value}</Text>
    },

    {
      title: "物料名称",
      dataIndex: "ItemName",
      key: "ItemName",
      width: 220,
      render: (value: string) =>
        value ? <Text>{value}</Text> : <Text type="secondary">暂无名称</Text>
    },

    {
      title: "库存数量",
      dataIndex: "Quantity",
      key: "Quantity",
      width: 130,
      align: "right",
      render: (value: number, record) => (
        <Button
          type="link"
          size="small"
          style={{ padding: 0, fontWeight: 600 }}
          onClick={() => handleOpenSerialNumbers(record)}
        >
          {formatQuantity(value)}
        </Button>
      )
    },

    {
      title: "预留数量",
      dataIndex: "ReservedQty",
      key: "ReservedQty",
      width: 130,
      align: "right",
      render: (value: number) => (
        <Text type="warning">{formatQuantity(value)}</Text>
      )
    },

    {
      title: "可用数量",
      dataIndex: "AvailableQty",
      key: "AvailableQty",
      width: 130,
      align: "right",
      render: (value: number) => (
        <Text type="success">{formatQuantity(value)}</Text>
      )
    }
  ];

  // ----------------------------------------------------------------------
  // Render
  // ----------------------------------------------------------------------

  return (
    <div style={{ paddingBottom: 24 }}>
      {/* ================================================================ */}
      {/* 页面标题 */}
      {/* ================================================================ */}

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
            <DatabaseOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              库位库存管理
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              查询和查看各组织库位物料库存、可用数量及预留数量
            </Text>
          </div>
        </Space>
      </div>

      {/* ================================================================ */}
      {/* 查询条件 Card */}
      {/* ================================================================ */}

      <Card
        title={
          <Space>
            <SearchOutlined />
            <span>库存查询</span>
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
        <Row gutter={[16, 16]} align="bottom">
          {/* 组织编码 */}

          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={{ marginBottom: 8 }}>
              <Text>组织编码</Text>
              <Text type="danger"> *</Text>
            </div>

            <Input
              allowClear
              placeholder="请输入组织编码"
              value={filters.OrgCode}
              onChange={(e) => updateFilter("OrgCode", e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>

          {/* 库位编码 */}

          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={{ marginBottom: 8 }}>
              <Text>库位编码</Text>
            </div>

            <Input
              allowClear
              placeholder="请输入库位编码"
              value={filters.LocationCode}
              onChange={(e) => updateFilter("LocationCode", e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>

          {/* 库位名称 */}

          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={{ marginBottom: 8 }}>
              <Text>库位名称</Text>
            </div>

            <Input
              allowClear
              placeholder="请输入库位名称"
              value={filters.LocationName}
              onChange={(e) => updateFilter("LocationName", e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>

          {/* 物料编码 */}

          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={{ marginBottom: 8 }}>
              <Text>物料编码</Text>
            </div>

            <Input
              allowClear
              placeholder="请输入物料编码"
              value={filters.ItemCode}
              onChange={(e) => updateFilter("ItemCode", e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>

          {/* 物料名称 */}

          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={{ marginBottom: 8 }}>
              <Text>物料名称</Text>
            </div>

            <Input
              allowClear
              placeholder="请输入物料名称"
              value={filters.ItemName}
              onChange={(e) => updateFilter("ItemName", e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>

          {/* 查询按钮 */}

          <Col xs={24}>
            <Row justify="end">
              <Space>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  loading={loading}
                  onClick={handleSearch}
                >
                  查询
                </Button>

                <Button icon={<ReloadOutlined />} onClick={handleReset}>
                  重置
                </Button>
              </Space>
            </Row>
          </Col>
        </Row>
      </Card>

      {/* ================================================================ */}
      {/* 库存列表 Card */}
      {/* ================================================================ */}

      <Card
        title={
          <Space>
            <UnorderedListOutlined />
            <span>库存列表</span>
          </Space>
        }
        variant="borderless"
        styles={{
          body: {
            padding: 24
          }
        }}
      >
        <Table<ILocationInventoryItem>
          rowKey="Id"
          columns={columns}
          dataSource={inventories}
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 1250 }}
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
                    ? "暂无库存数据"
                    : "请输入组织编码后查询"
                }
              />
            )
          }}
        />
      </Card>

      {/* 库存序列号明细弹窗 */}
      <LocationInventorySerialNumberModal
        open={serialModalOpen}
        inventory={selectedInventory}
        onClose={handleCloseSerialNumbers}
      />
    </div>
  );
}
