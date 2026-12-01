import { useCallback, useEffect, useState } from "react";

import {
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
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
  FileTextOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined
} from "@ant-design/icons";

import {
  getLabels,
  createLabel,
  updateLabel,
  deleteLabel
} from "src/api/label";

import { getErrorMessage } from "src/lib/error";

import {
  LabelType,
  LABEL_TYPE_CONFIG,
  LABEL_TYPE_OPTIONS
} from "src/types/label";

import type {
  ILabelItem,
  GetLabelsRequest,
  CreateLabelDto,
  UpdateLabelDto,
  LabelType as LabelTypeValue
} from "src/types/label";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;
const SEARCH_DEBOUNCE = 300;

// ----------------------------------------------------------------------
// Form
// ----------------------------------------------------------------------

interface LabelFormValues {
  OrgCode: string;
  ItemCode: string;
  FileName: string;
  LabelType: LabelTypeValue;
}

// ----------------------------------------------------------------------

export default function LabelManagement() {
  const [form] = Form.useForm<LabelFormValues>();

  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [labels, setLabels] = useState<ILabelItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 查询条件
  const [orgCode, setOrgCode] = useState("");
  const [itemCode, setItemCode] = useState("");

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 弹窗
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLabel, setEditingLabel] = useState<ILabelItem | null>(null);

  // ----------------------------------------------------------------------
  // 查询标签
  // ----------------------------------------------------------------------

  const fetchLabels = useCallback(async () => {
    setLoading(true);

    try {
      const params: GetLabelsRequest = {
        PageIndex: pageIndex,
        PageSize: pageSize,
        OrgCode: orgCode.trim() || undefined,
        ItemCode: itemCode.trim() || undefined
      };

      const result = await getLabels(params);

      setLabels(result.Labels || []);
      setTotal(result.TotalCount);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [pageIndex, pageSize, orgCode, itemCode]);

  // 搜索防抖
  useEffect(() => {
    const timer = window.setTimeout(fetchLabels, SEARCH_DEBOUNCE);

    return () => window.clearTimeout(timer);
  }, [fetchLabels]);

  // ----------------------------------------------------------------------
  // 新建
  // ----------------------------------------------------------------------

  const openCreateModal = () => {
    setEditingLabel(null);

    form.resetFields();

    form.setFieldsValue({
      LabelType: LabelType.WashingLabel
    });

    setModalOpen(true);
  };

  // ----------------------------------------------------------------------
  // 编辑
  // ----------------------------------------------------------------------

  const openEditModal = (record: ILabelItem) => {
    setEditingLabel(record);

    form.setFieldsValue({
      OrgCode: record.OrgCode,
      ItemCode: record.ItemCode,
      FileName: record.FileName,
      LabelType: record.LabelType
    });

    setModalOpen(true);
  };

  // ----------------------------------------------------------------------
  // 关闭弹窗
  // ----------------------------------------------------------------------

  const handleModalCancel = () => {
    if (submitting) return;

    setModalOpen(false);
    setEditingLabel(null);
    form.resetFields();
  };

  // ----------------------------------------------------------------------
  // 提交
  // ----------------------------------------------------------------------

  const handleSubmit = async (values: LabelFormValues) => {
    setSubmitting(true);

    try {
      const params: CreateLabelDto = {
        OrgCode: values.OrgCode.trim(),
        ItemCode: values.ItemCode.trim(),
        FileName: values.FileName.trim(),
        LabelType: values.LabelType
      };

      if (editingLabel) {
        const updateParams: UpdateLabelDto = params;

        await updateLabel(editingLabel.Id, updateParams);

        message.success("标签模板修改成功");
      } else {
        await createLabel(params);

        message.success("标签模板创建成功");
      }

      setModalOpen(false);
      setEditingLabel(null);
      form.resetFields();

      // 创建成功后返回第一页
      if (!editingLabel && pageIndex !== 1) {
        setPageIndex(1);
      } else {
        await fetchLabels();
      }
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  // ----------------------------------------------------------------------
  // 删除
  // ----------------------------------------------------------------------

  const handleDelete = async (id: number) => {
    try {
      await deleteLabel(id);

      message.success("标签模板已删除");

      // 当前页只有一条数据时，返回上一页
      if (labels.length === 1 && pageIndex > 1) {
        setPageIndex((prev) => prev - 1);
      } else {
        await fetchLabels();
      }
    } catch (error) {
      message.error(getErrorMessage(error));
    }
  };

  // ----------------------------------------------------------------------
  // 搜索
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    setPageIndex(1);

    // 当前已经是第一页时，主动查询
    if (pageIndex === 1) {
      fetchLabels();
    }
  };

  // ----------------------------------------------------------------------
  // 重置
  // ----------------------------------------------------------------------

  const resetFilters = () => {
    setOrgCode("");
    setItemCode("");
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

  const columns: TableColumnsType<ILabelItem> = [
    {
      title: "组织编码",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 120
    },
    {
      title: "物料编码",
      dataIndex: "ItemCode",
      key: "ItemCode",
      width: 160,
      render: (value: string) => <Text strong>{value}</Text>
    },
    {
      title: "标签文件",
      dataIndex: "FileName",
      key: "FileName",
      width: 220,
      render: (value: string) => (
        <Space size={8}>
          <FileTextOutlined style={{ color: "#1677ff" }} />
          <Text>{value}</Text>
        </Space>
      )
    },
    {
      title: "标签类型",
      dataIndex: "LabelType",
      key: "LabelType",
      width: 120,
      render: (value: LabelTypeValue) => {
        const config = LABEL_TYPE_CONFIG[value];

        return (
          <Tag color={config?.color || "default"}>
            {config?.label || "未知类型"}
          </Tag>
        );
      }
    },
    {
      title: "创建人",
      dataIndex: "CreatedBy",
      key: "CreatedBy",
      width: 120,
      render: (value?: string) => value || "-"
    },
    {
      title: "创建时间",
      dataIndex: "CreatedOn",
      key: "CreatedOn",
      width: 180,
      render: (value?: string) =>
        value ? new Date(value).toLocaleString() : "-"
    },
    {
      title: "修改人",
      dataIndex: "ModifiedBy",
      key: "ModifiedBy",
      width: 120,
      render: (value?: string) => value || "-"
    },
    {
      title: "修改时间",
      dataIndex: "ModifiedOn",
      key: "ModifiedOn",
      width: 120,
      render: (value?: string) =>
        value ? new Date(value).toLocaleString() : "-"
    },
    {
      title: "操作",
      key: "action",
      width: 150,
      align: "right",
      render: (_, record) => (
        <Space size={0}>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
          >
            编辑
          </Button>

          <Popconfirm
            title="确认删除该标签模板？"
            description="删除后将无法恢复。"
            onConfirm={() => handleDelete(record.Id)}
            okText="确定"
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
            <FileTextOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              标签模板管理
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              管理物料标签模板及其匹配规则
            </Text>
          </div>
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
        >
          新建标签
        </Button>
      </div>

      {/* 标签列表 */}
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
            标签模板列表
          </Title>

          <Button
            type="text"
            size="small"
            icon={<ReloadOutlined />}
            loading={loading}
            onClick={fetchLabels}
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
            <Col xs={24} sm={12} md={6}>
              <Input
                allowClear
                placeholder="组织编码"
                value={orgCode}
                onChange={(e) => {
                  setOrgCode(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Input
                allowClear
                prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
                placeholder="物料编码"
                value={itemCode}
                onChange={(e) => {
                  setItemCode(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} md={12}>
              <Space>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={handleSearch}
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
        <Table<ILabelItem>
          rowKey="Id"
          columns={columns}
          dataSource={labels}
          loading={loading}
          scroll={{ x: 1100 }}
          onChange={handleTableChange}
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
            emptyText: <Empty description="暂无标签模板数据" />
          }}
        />
      </Card>

      {/* 新建 / 编辑弹窗 */}
      <Modal
        title={editingLabel ? "编辑标签模板" : "新建标签模板"}
        open={modalOpen}
        onCancel={handleModalCancel}
        onOk={() => form.submit()}
        confirmLoading={submitting}
        okText="保存"
        cancelText="取消"
        destroyOnHidden
      >
        <Form<LabelFormValues>
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label="组织编码"
            name="OrgCode"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "请输入组织编码"
              },
              {
                max: 50,
                message: "组织编码不能超过 50 个字符"
              }
            ]}
          >
            <Input
              maxLength={50}
              placeholder="请输入组织编码"
              disabled={submitting}
            />
          </Form.Item>

          <Form.Item
            label="物料编码"
            name="ItemCode"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "请输入物料编码或匹配前缀"
              },
              {
                max: 50,
                message: "物料编码不能超过 50 个字符"
              }
            ]}
            extra="支持前缀匹配，例如 3、302、30201，匹配时优先选择最长前缀。"
          >
            <Input
              maxLength={50}
              placeholder="请输入物料编码或匹配前缀"
              disabled={submitting}
            />
          </Form.Item>

          <Form.Item
            label="标签文件名"
            name="FileName"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "请输入标签文件名"
              },
              {
                max: 255,
                message: "文件名不能超过 255 个字符"
              }
            ]}
          >
            <Input
              maxLength={255}
              placeholder="请输入标签文件名"
              disabled={submitting}
            />
          </Form.Item>

          <Form.Item
            label="标签类型"
            name="LabelType"
            rules={[
              {
                required: true,
                message: "请选择标签类型"
              },
              {
                type: "number",
                min: 0,
                max: 1,
                message: "标签类型不合法"
              }
            ]}
          >
            <Select
              placeholder="请选择标签类型"
              options={LABEL_TYPE_OPTIONS}
              disabled={submitting}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
