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
// 查询条件
// ----------------------------------------------------------------------

interface LabelFilters {
  OrgCode: string;
  ItemCode: string;
}

const createEmptyFilters = (): LabelFilters => ({
  OrgCode: "",
  ItemCode: ""
});

// ----------------------------------------------------------------------
// 表单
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

  // 编辑中的查询条件
  const [filters, setFilters] = useState<LabelFilters>(createEmptyFilters);

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] =
    useState<LabelFilters>(createEmptyFilters);

  // 查询触发标识
  const [searchKey, setSearchKey] = useState(0);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 弹窗
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLabel, setEditingLabel] = useState<ILabelItem | null>(null);

  // ----------------------------------------------------------------------
  // 查询条件判断
  // ----------------------------------------------------------------------

  const hasQueryConditions = Object.values(queryFilters).some(
    (value) => value.trim() !== ""
  );

  // ----------------------------------------------------------------------
  // 查询标签
  // ----------------------------------------------------------------------

  const fetchLabels = useCallback(async () => {
    setLoading(true);

    try {
      const params: GetLabelsRequest = {
        PageIndex: pageIndex,
        PageSize: pageSize,
        OrgCode: queryFilters.OrgCode.trim() || undefined,
        ItemCode: queryFilters.ItemCode.trim() || undefined
      };

      const result = await getLabels(params);

      setLabels(result.Labels || []);
      setTotal(result.TotalCount || 0);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [pageIndex, pageSize, queryFilters]);

  // ----------------------------------------------------------------------
  // 自动查询
  // ----------------------------------------------------------------------

  useEffect(() => {
    // 没有已提交的查询条件，不请求接口
    if (!hasQueryConditions) {
      setLabels([]);
      setTotal(0);
      setLoading(false);
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchLabels();
    }, SEARCH_DEBOUNCE);

    return () => {
      window.clearTimeout(timer);
    };
  }, [fetchLabels, searchKey, hasQueryConditions]);

  // ----------------------------------------------------------------------
  // 修改查询条件
  // ----------------------------------------------------------------------

  const handleFilterChange = (field: keyof LabelFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  // ----------------------------------------------------------------------
  // 查询
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    const nextFilters: LabelFilters = {
      OrgCode: filters.OrgCode.trim(),
      ItemCode: filters.ItemCode.trim()
    };

    const hasConditions = Object.values(nextFilters).some(
      (value) => value !== ""
    );

    if (!hasConditions) {
      message.warning("请至少填写一个查询条件");
      return;
    }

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

    setLabels([]);
    setTotal(0);
    setLoading(false);
  };

  // ----------------------------------------------------------------------
  // 刷新
  // ----------------------------------------------------------------------

  const handleRefresh = () => {
    if (!hasQueryConditions) {
      message.warning("请先填写查询条件并执行查询");
      return;
    }

    setSearchKey((prev) => prev + 1);
  };

  // ----------------------------------------------------------------------
  // 新建标签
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
  // 编辑标签
  // ----------------------------------------------------------------------

  const openEditModal = (record: ILabelItem) => {
    if (submitting) return;

    setEditingLabel(record);

    form.resetFields();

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
    if (submitting) return;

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

      // 保存成功后回到第一页并刷新
      setPageIndex(1);
      setSearchKey((prev) => prev + 1);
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

      // 当前页只有一条数据且不是第一页时，返回上一页
      if (labels.length === 1 && pageIndex > 1) {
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
  // 标签类型显示
  // ----------------------------------------------------------------------

  const renderLabelType = (value: LabelTypeValue) => {
    const config = LABEL_TYPE_CONFIG[value];

    return (
      <Tag color={config?.color || "default"} bordered={false}>
        {config?.label || "未知类型"}
      </Tag>
    );
  };

  // ----------------------------------------------------------------------
  // 表格列
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<ILabelItem> = [
    {
      title: "组织编码",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 120,
      render: (value: string) => (
        <Tag color="blue" bordered={false}>
          {value}
        </Tag>
      )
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
      ellipsis: true,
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
      render: (value: LabelTypeValue) => renderLabelType(value)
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
      render: (value?: string) => {
        if (!value) return "-";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
          ? "-"
          : date.toLocaleString("zh-CN");
      }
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
      width: 180,
      render: (value?: string) => {
        if (!value) return "-";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
          ? "-"
          : date.toLocaleString("zh-CN");
      }
    },
    {
      title: "操作",
      key: "action",
      width: 150,
      fixed: "right",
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

      {/* 查询条件 */}
      <Card
        title={
          <Space>
            <SearchOutlined style={{ color: "#1677ff" }} />
            <span>标签模板查询</span>
          </Space>
        }
        variant="borderless"
        style={{ marginBottom: 20 }}
        styles={{
          body: {
            padding: 20
          }
        }}
      >
        <Space orientation="vertical" size={18} style={{ width: "100%" }}>
          {/* 查询条件 */}
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>
                <Text type="secondary">组织编码</Text>
              </div>

              <Input
                allowClear
                placeholder="请输入组织编码"
                value={filters.OrgCode}
                onChange={(e) => handleFilterChange("OrgCode", e.target.value)}
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>
                <Text type="secondary">物料编码</Text>
              </div>

              <Input
                allowClear
                placeholder="请输入物料编码"
                value={filters.ItemCode}
                onChange={(e) => handleFilterChange("ItemCode", e.target.value)}
                onPressEnter={handleSearch}
              />
            </Col>
          </Row>

          {/* 查询操作 */}
          <Row justify="end">
            <Space wrap>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleSearch}
              >
                查询
              </Button>

              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>

              <Button
                icon={<ReloadOutlined />}
                loading={loading}
                disabled={!hasQueryConditions}
                onClick={handleRefresh}
              >
                刷新
              </Button>
            </Space>
          </Row>
        </Space>
      </Card>

      {/* 标签模板列表 */}
      <Card
        variant="borderless"
        styles={{
          body: {
            padding: 20
          }
        }}
      >
        {/* 列表标题栏 */}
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
          <Title level={5} style={{ margin: 0 }}>
            标签模板列表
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

        <Table<ILabelItem>
          rowKey="Id"
          columns={columns}
          dataSource={labels}
          loading={loading}
          scroll={{ x: 1300 }}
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
            emptyText: (
              <Empty
                description={
                  hasQueryConditions
                    ? "暂无标签模板数据"
                    : "请填写查询条件后查询"
                }
              />
            )
          }}
        />
      </Card>

      {/* 新建 / 编辑标签弹窗 */}
      <Modal
        title={editingLabel ? "编辑标签模板" : "新建标签模板"}
        open={modalOpen}
        onCancel={handleModalCancel}
        onOk={() => form.submit()}
        confirmLoading={submitting}
        okText="保存"
        cancelText="取消"
        destroyOnHidden
        width={560}
      >
        <Form<LabelFormValues>
          form={form}
          layout="vertical"
          autoComplete="off"
          onFinish={handleSubmit}
          style={{ marginTop: 24 }}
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
