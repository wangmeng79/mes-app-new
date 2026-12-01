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
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  EnvironmentOutlined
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

const getLocationTypeTag = (type: LocationType) => {
  const config: Record<LocationType, { label: string; color: string }> = {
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

  const item = config[type];

  return item ? <Tag color={item.color}>{item.label}</Tag> : <Tag>未知</Tag>;
};

// ----------------------------------------------------------------------

export default function LocationManagement() {
  const [form] = Form.useForm<CreateLocationDto>();

  // 库位列表
  const [locations, setLocations] = useState<ILocationItem[]>([]);

  // 加载状态
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 查询条件
  const [orgCode, setOrgCode] = useState("");
  const [locationCode, setLocationCode] = useState("");

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 弹窗
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<ILocationItem | null>(
    null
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
        OrgCode: orgCode.trim(),
        LocationCode: locationCode.trim()
      });

      if (!result.Success) {
        throw new Error("获取库位列表失败");
      }

      setLocations(result.Locations || []);
      setTotal(result.TotalCount || 0);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [pageIndex, pageSize, orgCode, locationCode]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchLocations();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchLocations]);

  // ----------------------------------------------------------------------
  // 新建库位
  // ----------------------------------------------------------------------

  const openCreateModal = () => {
    setEditingLocation(null);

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
    setDetailLoading(true);

    try {
      const detail = await getLocation(record.Id);

      setEditingLocation(detail);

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
    }
  };

  // ----------------------------------------------------------------------
  // 保存库位
  // ----------------------------------------------------------------------

  const handleSubmit = async () => {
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

      await fetchLocations();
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

      if (locations.length === 1 && pageIndex > 1) {
        setPageIndex((prev) => prev - 1);
      } else {
        await fetchLocations();
      }
    } catch (error) {
      message.error(getErrorMessage(error));
    }
  };

  // ----------------------------------------------------------------------
  // 搜索
  // ----------------------------------------------------------------------

  const resetFilters = () => {
    setOrgCode("");
    setLocationCode("");
    setPageIndex(1);
  };

  // ----------------------------------------------------------------------
  // 分页
  // ----------------------------------------------------------------------

  const handleTableChange = (pagination: TablePaginationConfig) => {
    setPageIndex(pagination.current || 1);
    setPageSize(pagination.pageSize || DEFAULT_PAGE_SIZE);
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
      render: (value: string) => <Tag color="blue">{value}</Tag>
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
      render: (value: number) => <Text>{value ?? 0}</Text>
    },
    {
      title: "可用容量",
      dataIndex: "Available",
      key: "Available",
      width: 100,
      align: "right",
      render: (value: number) => (
        <Text type={value <= 0 ? "danger" : "success"}>{value ?? 0}</Text>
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
        <Tag color={value ? "success" : "default"}>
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
        <Tag color={value ? "error" : "success"}>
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
            loading={detailLoading && editingLocation?.Id === record.Id}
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
            onClick={fetchLocations}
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
            <Col xs={24} sm={12} lg={8}>
              <Input
                allowClear
                prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
                placeholder="组织编码"
                value={orgCode}
                onChange={(e) => {
                  setOrgCode(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} lg={8}>
              <Input
                allowClear
                prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
                placeholder="库位编码"
                value={locationCode}
                onChange={(e) => {
                  setLocationCode(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col span={24}>
              <Space>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={() => {
                    setPageIndex(1);
                    fetchLocations();
                  }}
                >
                  查询
                </Button>

                <Button icon={<ReloadOutlined />} onClick={resetFilters}>
                  重置
                </Button>
              </Space>
            </Col>
          </Row>
        </div>

        {/* 表格 */}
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
            emptyText: <Empty description="暂无库位数据" />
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
                  disabled={!!editingLocation}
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
                  disabled={!!editingLocation}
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
                <Input placeholder="请输入库位名称" />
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
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
}
