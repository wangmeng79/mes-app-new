import { useCallback, useEffect, useState } from "react";

import {
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message
} from "antd";

import type { TableColumnsType, TablePaginationConfig } from "antd";

import {
  DeleteOutlined,
  EditOutlined,
  EnvironmentOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined
} from "@ant-design/icons";

import {
  getLocations,
  getLocation,
  createLocation,
  updateLocation,
  deleteLocation
} from "src/api/location";

import { getErrorMessage } from "src/lib/error";

import { LocationType } from "src/types/location";

import type {
  ILocationItem,
  CreateLocationDto,
  UpdateLocationDto
} from "src/types/location";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;
const SEARCH_DEBOUNCE = 300;

// ----------------------------------------------------------------------
// 库位类型选项
// ----------------------------------------------------------------------

const LOCATION_TYPE_OPTIONS = [
  {
    label: "正常",
    value: LocationType.Normal
  },
  {
    label: "待修",
    value: LocationType.PendingRepair
  },
  {
    label: "待退",
    value: LocationType.PendingReturn
  }
];

// ----------------------------------------------------------------------
// 库位类型显示
// ----------------------------------------------------------------------

const LOCATION_TYPE_CONFIG: Record<
  LocationType,
  { label: string; color: string }
> = {
  [LocationType.Normal]: {
    label: "正常",
    color: "success"
  },
  [LocationType.PendingRepair]: {
    label: "待修",
    color: "warning"
  },
  [LocationType.PendingReturn]: {
    label: "待退",
    color: "processing"
  }
};

const getLocationTypeTag = (type: LocationType) => {
  const item = LOCATION_TYPE_CONFIG[type];

  return item ? (
    <Tag color={item.color} bordered={false}>
      {item.label}
    </Tag>
  ) : (
    <Tag bordered={false}>未知类型</Tag>
  );
};

// ----------------------------------------------------------------------
// 查询条件
// ----------------------------------------------------------------------

interface LocationFilters {
  OrgCode: string;
  LocationCode: string;
}

const createEmptyFilters = (): LocationFilters => ({
  OrgCode: "",
  LocationCode: ""
});

// ----------------------------------------------------------------------

export default function LocationManagement() {
  const [form] = Form.useForm<CreateLocationDto>();

  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [locations, setLocations] = useState<ILocationItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 编辑中的查询条件
  const [filters, setFilters] = useState<LocationFilters>(createEmptyFilters);

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] =
    useState<LocationFilters>(createEmptyFilters);

  // 查询触发标识，支持相同条件重复查询
  const [searchKey, setSearchKey] = useState(0);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 弹窗
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<ILocationItem | null>(
    null
  );

  // 当前正在加载详情的库位 ID
  const [editingId, setEditingId] = useState<number>();

  // ----------------------------------------------------------------------
  // 查询条件判断
  // ----------------------------------------------------------------------

  const hasQueryConditions = Object.values(queryFilters).some(
    (value) => value.trim() !== ""
  );

  // ----------------------------------------------------------------------
  // 查询库位
  // ----------------------------------------------------------------------

  const fetchLocations = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getLocations({
        PageIndex: pageIndex,
        PageSize: pageSize,
        OrgCode: queryFilters.OrgCode.trim(),
        LocationCode: queryFilters.LocationCode.trim()
      });

      if (!result.Success) {
        throw new Error(result.Message || "获取库位列表失败");
      }

      setLocations(result.Locations || []);
      setTotal(result.TotalCount || 0);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [pageIndex, pageSize, queryFilters]);

  // ----------------------------------------------------------------------
  // 自动查询
  // 只有提交查询条件后才请求接口
  // ----------------------------------------------------------------------

  useEffect(() => {
    if (!hasQueryConditions) {
      setLocations([]);
      setTotal(0);
      setLoading(false);
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchLocations();
    }, SEARCH_DEBOUNCE);

    return () => {
      window.clearTimeout(timer);
    };
  }, [fetchLocations, searchKey, hasQueryConditions]);

  // ----------------------------------------------------------------------
  // 修改查询条件
  // ----------------------------------------------------------------------

  const handleFilterChange = (field: keyof LocationFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  // ----------------------------------------------------------------------
  // 查询
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    const nextFilters: LocationFilters = {
      OrgCode: filters.OrgCode.trim(),
      LocationCode: filters.LocationCode.trim()
    };

    const hasConditions = Object.values(nextFilters).some(
      (value) => value !== ""
    );

    if (!hasConditions) {
      message.warning("请至少填写一个查询条件");
      return;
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

    setLocations([]);
    setTotal(0);
    setLoading(false);
  };

  // ----------------------------------------------------------------------
  // 刷新
  // ----------------------------------------------------------------------

  const handleRefresh = () => {
    if (!hasQueryConditions) {
      message.warning("请先填写查询条件");
      return;
    }

    setSearchKey((prev) => prev + 1);
  };

  // ----------------------------------------------------------------------
  // 新建库位
  // ----------------------------------------------------------------------

  const openCreateModal = () => {
    setEditingLocation(null);
    setEditingId(undefined);

    form.resetFields();

    form.setFieldsValue({
      OrgCode: "",
      LocationCode: "",
      LocationName: "",
      Description: "",
      Capacity: 100,
      LocationType: LocationType.Normal,
      Priority: 100
    });

    setModalOpen(true);
  };

  // ----------------------------------------------------------------------
  // 编辑库位
  // ----------------------------------------------------------------------

  const openEditModal = async (record: ILocationItem) => {
    if (detailLoading || submitting) return;

    setDetailLoading(true);
    setEditingId(record.Id);

    try {
      const detail = await getLocation(record.Id);

      setEditingLocation(detail);

      form.resetFields();

      form.setFieldsValue({
        OrgCode: detail.OrgCode,
        LocationCode: detail.LocationCode,
        LocationName: detail.LocationName,
        Description: detail.Description || "",
        Capacity: detail.Capacity,
        LocationType: detail.LocationType,
        Priority: detail.Priority
      });

      setModalOpen(true);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setDetailLoading(false);
      setEditingId(undefined);
    }
  };

  // ----------------------------------------------------------------------
  // 保存库位
  // ----------------------------------------------------------------------

  const handleSubmit = async () => {
    if (submitting) return;

    try {
      const values = await form.validateFields();

      setSubmitting(true);

      if (editingLocation) {
        const updateParams: UpdateLocationDto = {
          LocationName: values.LocationName.trim(),
          Description: values.Description?.trim(),
          Capacity: values.Capacity,
          LocationType: values.LocationType,
          Priority: values.Priority
        };

        await updateLocation(editingLocation.Id, updateParams);

        message.success("库位修改成功");
      } else {
        const createParams: CreateLocationDto = {
          OrgCode: values.OrgCode.trim(),
          LocationCode: values.LocationCode.trim(),
          LocationName: values.LocationName.trim(),
          Description: values.Description?.trim(),
          Capacity: values.Capacity,
          LocationType: values.LocationType,
          Priority: values.Priority
        };

        await createLocation(createParams);

        message.success("库位创建成功");
      }

      setModalOpen(false);
      setEditingLocation(null);

      form.resetFields();

      // 保存成功后回到第一页，并刷新当前已提交的查询
      setPageIndex(1);
      setSearchKey((prev) => prev + 1);
    } catch (error) {
      // 表单校验错误由 Ant Design Form 自行处理
      if (error && typeof error === "object" && "errorFields" in error) {
        return;
      }

      message.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  // ----------------------------------------------------------------------
  // 关闭弹窗
  // ----------------------------------------------------------------------

  const handleModalCancel = () => {
    if (submitting) return;

    setModalOpen(false);
    setEditingLocation(null);

    form.resetFields();
  };

  // ----------------------------------------------------------------------
  // 删除库位
  // ----------------------------------------------------------------------

  const handleDelete = async (id: number) => {
    try {
      await deleteLocation(id);

      message.success("库位已删除");

      // 当前页只有一条数据且不是第一页时，返回上一页
      if (locations.length === 1 && pageIndex > 1) {
        setPageIndex((prev) => prev - 1);
      } else {
        setSearchKey((prev) => prev + 1);
      }
    } catch (error) {
      message.error(getErrorMessage(error));
    }
  };

  // ----------------------------------------------------------------------
  // 分页
  // ----------------------------------------------------------------------

  const handleTableChange = (pagination: TablePaginationConfig) => {
    const nextPageSize = pagination.pageSize || DEFAULT_PAGE_SIZE;
    const nextPageIndex = pagination.current || 1;

    if (nextPageSize !== pageSize) {
      setPageIndex(1);
      setPageSize(nextPageSize);
      return;
    }

    setPageIndex(nextPageIndex);
  };

  // ----------------------------------------------------------------------
  // 表格列
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<ILocationItem> = [
    {
      title: "组织",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 100,
      render: (value: string) => (
        <Tag color="blue" bordered={false}>
          {value}
        </Tag>
      )
    },
    {
      title: "库位编码",
      dataIndex: "LocationCode",
      key: "LocationCode",
      width: 150,
      render: (value: string) => (
        <Text code copyable>
          {value}
        </Text>
      )
    },
    {
      title: "库位名称",
      dataIndex: "LocationName",
      key: "LocationName",
      width: 160,
      render: (value: string) => <Text strong>{value}</Text>
    },
    {
      title: "库位类型",
      dataIndex: "LocationType",
      key: "LocationType",
      width: 110,
      render: (value: LocationType) => getLocationTypeTag(value)
    },
    {
      title: "容量",
      dataIndex: "Capacity",
      key: "Capacity",
      width: 100,
      align: "right"
    },
    {
      title: "已使用",
      dataIndex: "Used",
      key: "Used",
      width: 100,
      align: "right",
      render: (value: number) => value ?? 0
    },
    {
      title: "可用容量",
      dataIndex: "Available",
      key: "Available",
      width: 100,
      align: "right",
      render: (value: number) => (
        <Text type={(value ?? 0) <= 0 ? "danger" : "success"}>
          {value ?? 0}
        </Text>
      )
    },
    {
      title: "优先级",
      dataIndex: "Priority",
      key: "Priority",
      width: 90,
      align: "center"
    },
    {
      title: "状态",
      dataIndex: "IsEnabled",
      key: "IsEnabled",
      width: 90,
      render: (value: boolean) => (
        <Tag color={value ? "success" : "default"} bordered={false}>
          {value ? "已启用" : "已禁用"}
        </Tag>
      )
    },
    {
      title: "锁定状态",
      dataIndex: "IsLocked",
      key: "IsLocked",
      width: 100,
      render: (value: boolean) => (
        <Tag color={value ? "error" : "success"} bordered={false}>
          {value ? "已锁定" : "正常"}
        </Tag>
      )
    },
    {
      title: "操作",
      key: "action",
      width: 140,
      fixed: "right",
      align: "right",
      render: (_, record) => (
        <Space size={0}>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            loading={detailLoading && editingId === record.Id}
            disabled={detailLoading && editingId !== record.Id}
            onClick={() => openEditModal(record)}
          >
            编辑
          </Button>

          <Popconfirm
            title="确认删除该库位？"
            description="删除后将无法恢复，请谨慎操作。"
            onConfirm={() => handleDelete(record.Id)}
            okText="删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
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
            <EnvironmentOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              库位管理
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              管理仓库库位、容量及库位类型
            </Text>
          </div>
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
        >
          新建库位
        </Button>
      </div>

      {/* 查询条件 */}

      <Card
        title={
          <Space>
            <SearchOutlined />
            <span>库位查询</span>
          </Space>
        }
        variant="borderless"
        style={{ marginBottom: 20 }}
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
                  handleFilterChange("OrgCode", event.target.value)
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>库位编码</div>

              <Input
                allowClear
                placeholder="请输入库位编码"
                value={filters.LocationCode}
                onChange={(event) =>
                  handleFilterChange("LocationCode", event.target.value)
                }
                onPressEnter={handleSearch}
              />
            </Col>
          </Row>

          {/* 第二行：操作按钮 */}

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

              <Button
                icon={<ReloadOutlined />}
                onClick={handleRefresh}
                loading={loading}
                disabled={!hasQueryConditions}
              >
                刷新
              </Button>
            </Space>
          </Row>        
        </Space>
      </Card>

      {/* 库位列表 */}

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
            库位列表
          </Title>

          <Button
            type="text"
            size="small"
            icon={<ReloadOutlined />}
            loading={loading}
            disabled={!hasQueryConditions}
            onClick={handleRefresh}
          >
            刷新
          </Button>
        </div>

        {/* 库位表格 */}

        <Table<ILocationItem>
          rowKey="Id"
          columns={columns}
          dataSource={locations}
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 1200 }}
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
                  hasQueryConditions ? "暂无库位数据" : "请填写查询条件后查询"
                }
              />
            )
          }}
        />
      </Card>

      {/* 新建 / 编辑库位弹窗 */}

      <Modal
        title={editingLocation ? "编辑库位" : "新建库位"}
        open={modalOpen}
        onCancel={handleModalCancel}
        onOk={handleSubmit}
        confirmLoading={submitting}
        okText="保存"
        cancelText="取消"
        destroyOnHidden
        width={640}
      >
        <Form
          form={form}
          layout="vertical"
          autoComplete="off"
          style={{ marginTop: 24 }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="组织编码"
                name="OrgCode"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "请输入组织编码"
                  }
                ]}
              >
                <Input
                  placeholder="请输入组织编码"
                  disabled={!!editingLocation || submitting}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="库位编码"
                name="LocationCode"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "请输入库位编码"
                  }
                ]}
              >
                <Input
                  placeholder="请输入库位编码"
                  disabled={!!editingLocation || submitting}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="库位名称"
                name="LocationName"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "请输入库位名称"
                  },
                  {
                    max: 100,
                    message: "库位名称不能超过 100 个字符"
                  }
                ]}
              >
                <Input placeholder="请输入库位名称" disabled={submitting} />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="库位类型"
                name="LocationType"
                rules={[
                  {
                    required: true,
                    message: "请选择库位类型"
                  }
                ]}
              >
                <Select
                  placeholder="请选择库位类型"
                  options={LOCATION_TYPE_OPTIONS}
                  disabled={submitting}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="库位容量"
                name="Capacity"
                rules={[
                  {
                    required: true,
                    message: "请输入库位容量"
                  },
                  {
                    type: "number",
                    min: 0.000001,
                    message: "库位容量必须大于 0"
                  }
                ]}
              >
                <InputNumber
                  min={0}
                  precision={2}
                  style={{ width: "100%" }}
                  placeholder="请输入库位容量"
                  disabled={submitting}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="优先级"
                name="Priority"
                rules={[
                  {
                    required: true,
                    message: "请输入优先级"
                  },
                  {
                    type: "number",
                    min: 0,
                    message: "优先级不能小于 0"
                  }
                ]}
              >
                <InputNumber
                  min={0}
                  precision={0}
                  style={{ width: "100%" }}
                  placeholder="请输入优先级"
                  disabled={submitting}
                />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item label="库位描述" name="Description">
                <Input.TextArea
                  rows={3}
                  maxLength={500}
                  showCount
                  placeholder="请输入库位描述"
                  disabled={submitting}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
}
