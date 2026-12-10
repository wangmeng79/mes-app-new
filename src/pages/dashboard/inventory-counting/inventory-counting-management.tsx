import { useCallback, useEffect, useState } from "react";

import {
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Row,
  Space,
  Table,
  Tag,
  Typography,
  message
} from "antd";

import type { TableColumnsType, TablePaginationConfig } from "antd";

import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  DeleteOutlined,
  EyeOutlined,
  InboxOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  UnorderedListOutlined
} from "@ant-design/icons";

import dayjs from "dayjs";

import {
  getInventoryCountings,
  createInventoryCounting,
  deleteInventoryCounting,
  approveInventoryCounting
} from "src/api/inventory-counting";

import { getErrorMessage } from "src/lib/error";

import type {
  InventoryCountingDto,
  CreateInventoryCountingRequest,
  GetInventoryCountingsRequest
} from "src/types/inventory-counting";

import InventoryCountingDetailModal from "src/components/inventory-counting/inventory-counting-detail-modal";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { TextArea } = Input;

const DEFAULT_PAGE_SIZE = 10;

const DATE_FORMAT = "YYYY-MM-DD";
const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm:ss";

// ----------------------------------------------------------------------
// 查询条件类型
// ----------------------------------------------------------------------

interface InventoryCountingFilters {
  Id?: number;
  OrgCode?: string;
  ItemCode?: string;
  ItemName?: string;
  Sn?: string;
  StartDate?: string;
  EndDate?: string;
}

// ----------------------------------------------------------------------
// 创建表单类型
// ----------------------------------------------------------------------

interface CreateFormValues {
  OrgCode: string;
  Location: string;
  SerialNumbers: string;
  NeedApprove: boolean;
}

// ----------------------------------------------------------------------
// 创建空查询条件
// ----------------------------------------------------------------------

const createEmptyFilters = (): InventoryCountingFilters => ({
  Id: undefined,
  OrgCode: undefined,
  ItemCode: undefined,
  ItemName: undefined,
  Sn: undefined,
  StartDate: undefined,
  EndDate: undefined
});

// ----------------------------------------------------------------------
// 判断是否存在有效查询条件
// ----------------------------------------------------------------------

const hasQueryConditions = (filters: InventoryCountingFilters): boolean => {
  return Object.values(filters).some(
    (value) =>
      value !== undefined && value !== null && String(value).trim() !== ""
  );
};

// ----------------------------------------------------------------------

export default function InventoryCountingManagement() {
  // ----------------------------------------------------------------------
  // Form
  // ----------------------------------------------------------------------

  const [form] = Form.useForm<CreateFormValues>();

  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [countings, setCountings] = useState<InventoryCountingDto[]>([]);

  const [loading, setLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const [approvingId, setApprovingId] = useState<number | null>(null);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  // 编辑中的查询条件
  const [filters, setFilters] =
    useState<InventoryCountingFilters>(createEmptyFilters);

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] =
    useState<InventoryCountingFilters>(createEmptyFilters);

  // 查询触发标识，支持相同条件重复查询
  const [searchKey, setSearchKey] = useState(0);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);

  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [total, setTotal] = useState(0);

  // 新建弹窗
  const [modalOpen, setModalOpen] = useState(false);

  // 详情弹窗
  const [detailOpen, setDetailOpen] = useState(false);

  const [selectedCounting, setSelectedCounting] =
    useState<InventoryCountingDto | null>(null);

  // ----------------------------------------------------------------------
  // 查询盘点单
  // ----------------------------------------------------------------------

  const fetchCountings = useCallback(async () => {
    setLoading(true);

    try {
      const params: GetInventoryCountingsRequest = {
        ...queryFilters,
        PageIndex: pageIndex,
        PageSize: pageSize
      };

      const result = await getInventoryCountings(params);

      if (!result.Success) {
        throw new Error(result.Message || "获取盘点单列表失败");
      }

      setCountings(result.InventoryCountings || []);

      setTotal(result.TotalCount || 0);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [queryFilters, pageIndex, pageSize]);

  // ----------------------------------------------------------------------
  // 自动查询
  // 只有提交有效查询条件后才请求接口
  // ----------------------------------------------------------------------

  useEffect(() => {
    if (!hasQueryConditions(queryFilters)) {
      setCountings([]);
      setTotal(0);
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchCountings();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchCountings, searchKey, queryFilters]);

  // ----------------------------------------------------------------------
  // 搜索
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    const nextFilters: InventoryCountingFilters = {
      ...filters,
      Id: undefined,
      OrgCode: filters.OrgCode?.trim() || undefined,
      ItemCode: filters.ItemCode?.trim() || undefined,
      ItemName: filters.ItemName?.trim() || undefined,
      Sn: filters.Sn?.trim() || undefined
    };

    // 盘点单 ID 校验
    const rawId = (
      filters as InventoryCountingFilters & {
        IdText?: string;
      }
    ).IdText;

    // 由输入框提交的 ID 在下面单独处理
    if (rawId) {
      const id = Number(rawId);

      if (!Number.isInteger(id) || id <= 0) {
        message.warning("盘点单 ID 必须是正整数");
        return;
      }

      nextFilters.Id = id;
    }

    // 日期校验
    if (nextFilters.StartDate && nextFilters.EndDate) {
      const startDate = dayjs(nextFilters.StartDate);
      const endDate = dayjs(nextFilters.EndDate);

      if (!startDate.isValid() || !endDate.isValid()) {
        message.warning("请选择有效的日期");
        return;
      }

      if (endDate.isBefore(startDate, "day")) {
        message.warning("结束日期不能早于开始日期");
        return;
      }
    }

    if (!hasQueryConditions(nextFilters)) {
      message.warning("请至少输入一个查询条件");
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

    setSearchKey((prev) => prev + 1);

    setCountings([]);

    setTotal(0);
  };

  // ----------------------------------------------------------------------
  // 刷新
  // ----------------------------------------------------------------------

  const handleRefresh = () => {
    if (!hasQueryConditions(queryFilters)) {
      message.warning("请先填写查询条件");
      return;
    }

    setSearchKey((prev) => prev + 1);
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
  // 打开新建弹窗
  // ----------------------------------------------------------------------

  const handleOpenCreate = () => {
    form.resetFields();

    form.setFieldsValue({
      OrgCode: "",
      Location: "",
      SerialNumbers: "",
      NeedApprove: false
    });

    setModalOpen(true);
  };

  // ----------------------------------------------------------------------
  // 关闭新建弹窗
  // ----------------------------------------------------------------------

  const handleCloseCreate = () => {
    if (submitting) {
      return;
    }

    setModalOpen(false);

    form.resetFields();
  };

  // ----------------------------------------------------------------------
  // 创建盘点单
  // ----------------------------------------------------------------------

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();

      const serialNumbers = values.SerialNumbers.split(/[\r\n,，;；\s]+/)
        .map((item) => item.trim())
        .filter(Boolean);

      if (serialNumbers.length === 0) {
        message.warning("请输入盘点序列号");
        return;
      }

      if (new Set(serialNumbers).size !== serialNumbers.length) {
        message.warning("序列号存在重复，请检查");
        return;
      }

      const params: CreateInventoryCountingRequest = {
        OrgCode: values.OrgCode.trim(),
        Location: values.Location.trim(),
        SerialNumbers: serialNumbers,
        NeedApprove: values.NeedApprove
      };

      setSubmitting(true);

      const result = await createInventoryCounting(params);

      if (!result.Success) {
        throw new Error(result.Message || "创建盘点单失败");
      }

      message.success("盘点单创建成功");

      setModalOpen(false);

      form.resetFields();

      // 新建后返回第一页
      setPageIndex(1);

      // 重新执行查询
      setSearchKey((prev) => prev + 1);
    } catch (error) {
      // Ant Design Form 校验错误不显示全局错误消息
      if (error && typeof error === "object" && "errorFields" in error) {
        return;
      }

      message.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  // ----------------------------------------------------------------------
  // 删除盘点单
  // ----------------------------------------------------------------------

  const handleDelete = async (id: number) => {
    setDeletingId(id);

    try {
      await deleteInventoryCounting(id);
      message.success("盘点单已删除");

      // 当前页只有一条数据，且不是第一页
      if (countings.length === 1 && pageIndex > 1) {
        setPageIndex((prev) => prev - 1);
      } else {
        setSearchKey((prev) => prev + 1);
      }
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  };

  // ----------------------------------------------------------------------
  // 审批盘点单
  // ----------------------------------------------------------------------

  const handleApprove = async (id: number) => {
    setApprovingId(id);

    try {
      await approveInventoryCounting(id);

      message.success("盘点单审批成功");

      setSearchKey((prev) => prev + 1);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setApprovingId(null);
    }
  };

  // ----------------------------------------------------------------------
  // 查看详情
  // ----------------------------------------------------------------------

  const handleOpenDetail = (record: InventoryCountingDto) => {
    setSelectedCounting(record);

    setDetailOpen(true);
  };

  // ----------------------------------------------------------------------
  // 关闭详情
  // ----------------------------------------------------------------------

  const handleCloseDetail = () => {
    setDetailOpen(false);

    setSelectedCounting(null);
  };

  // ----------------------------------------------------------------------
  // 表格列
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<InventoryCountingDto> = [
    {
      title: "盘点单号",
      dataIndex: "Id",
      key: "Id",
      width: 110,
      render: (value: number) => (
        <Text code copyable>
          {value}
        </Text>
      )
    },
    {
      title: "组织",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 100,
      render: (value: string) => <Tag color="blue">{value}</Tag>
    },
    {
      title: "库位",
      dataIndex: "Location",
      key: "Location",
      width: 130
    },
    {
      title: "商品种类",
      key: "ItemCount",
      width: 100,
      render: (_, record) => (
        <Text>{record.InventoryCountingDetails?.length || 0} 种</Text>
      )
    },
    {
      title: "盘点数量",
      key: "Quantity",
      width: 110,
      align: "right",
      render: (_, record) => {
        const quantity = (record.InventoryCountingDetails || []).reduce(
          (sum, item) => sum + item.Quantity,
          0
        );

        return <Text strong>{quantity}</Text>;
      }
    },
    {
      title: "创建人",
      dataIndex: "CreatedBy",
      key: "CreatedBy",
      width: 110,
      render: (value: string) => value || "-"
    },
    {
      title: "创建时间",
      dataIndex: "CreatedDate",
      key: "CreatedDate",
      width: 170,
      render: (value: string) =>
        value ? dayjs(value).format(DATE_TIME_FORMAT) : "-"
    },
    {
      title: "审批状态",
      key: "ApprovalStatus",
      width: 110,
      align: "center",
      render: (_, record) =>
        record.ApprovedOn ? (
          <Tag color="success" icon={<CheckCircleOutlined />}>
            已审批
          </Tag>
        ) : (
          <Tag color="warning" icon={<ClockCircleOutlined />}>
            待审批
          </Tag>
        )
    },
    {
      title: "操作",
      key: "action",
      width: 240,
      fixed: "right",
      align: "center",
      render: (_, record) => (
        <Space size={0}>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleOpenDetail(record)}
          >
            详情
          </Button>

          {!record.ApprovedOn && (
            <>
              <Popconfirm
                title="确认审批该盘点单？"
                description="审批后将更新相关序列号的库存状态。"
                onConfirm={() => handleApprove(record.Id)}
                okText="确认审批"
                cancelText="取消"
                okButtonProps={{
                  loading: approvingId === record.Id
                }}
              >
                <Button
                  type="link"
                  size="small"
                  icon={<CheckCircleOutlined />}
                  loading={approvingId === record.Id}
                  disabled={approvingId !== null && approvingId !== record.Id}
                >
                  审批
                </Button>
              </Popconfirm>

              <Popconfirm
                title="确认删除该盘点单？"
                description="删除后将无法恢复。"
                onConfirm={() => handleDelete(record.Id)}
                okText="删除"
                cancelText="取消"
                okButtonProps={{
                  danger: true,
                  loading: deletingId === record.Id
                }}
              >
                <Button
                  type="link"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  loading={deletingId === record.Id}
                  disabled={deletingId !== null && deletingId !== record.Id}
                >
                  删除
                </Button>
              </Popconfirm>
            </>
          )}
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
            <InboxOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              库存盘点
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              管理库存盘点单、序列号及盘点审批
            </Text>
          </div>
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenCreate}
        >
          新建盘点单
        </Button>
      </div>

      {/* 查询条件 */}

      <Card
        title={
          <Space>
            <SearchOutlined />
            <span>盘点单查询</span>
          </Space>
        }
        variant="borderless"
        styles={{
          body: {
            padding: 24
          }
        }}
        style={{ marginBottom: 24 }}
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
                  setFilters((prev) => ({
                    ...prev,
                    OrgCode: event.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>盘点单号</div>

              <Input
                allowClear
                placeholder="请输入盘点单号"
                value={
                  (
                    filters as InventoryCountingFilters & {
                      IdText?: string;
                    }
                  ).IdText || ""
                }
                onChange={(event) => {
                  const value = event.target.value;

                  setFilters(
                    (prev) =>
                      ({
                        ...prev,
                        IdText: value
                      }) as InventoryCountingFilters
                  );
                }}
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>商品编码</div>

              <Input
                allowClear
                placeholder="请输入商品编码"
                value={filters.ItemCode}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    ItemCode: event.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>商品名称</div>

              <Input
                allowClear
                placeholder="请输入商品名称"
                value={filters.ItemName}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    ItemName: event.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>
          </Row>

          {/* 第二行：创建日期和操作按钮 */}

          <Row gutter={[16, 16]} align="bottom">
            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>序列号 SN</div>

              <Input
                allowClear
                placeholder="请输入序列号"
                value={filters.Sn}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    Sn: event.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>
            <Col xs={24} md={12} lg={12}>
              <div style={{ marginBottom: 8 }}>创建日期</div>

              <RangePicker
                style={{ width: "100%" }}
                allowClear
                format={DATE_FORMAT}
                placeholder={["开始日期", "结束日期"]}
                value={
                  filters.StartDate && filters.EndDate
                    ? [dayjs(filters.StartDate), dayjs(filters.EndDate)]
                    : null
                }
                onChange={(dates) =>
                  setFilters((prev) => ({
                    ...prev,
                    StartDate: dates?.[0]
                      ? dates[0].format(DATE_FORMAT)
                      : undefined,
                    EndDate: dates?.[1]
                      ? dates[1].format(DATE_FORMAT)
                      : undefined
                  }))
                }
              />
            </Col>
          </Row>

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

      {/* 盘点单列表 */}

      <Card
        title={
          <Space>
            <UnorderedListOutlined />
            <span>盘点单列表</span>
          </Space>
        }
        variant="borderless"
        styles={{
          body: {
            padding: 24
          }
        }}
      >
        {/* 盘点单表格 */}

        <Table<InventoryCountingDto>
          rowKey="Id"
          columns={columns}
          dataSource={countings}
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
                  hasQueryConditions(queryFilters)
                    ? "暂无盘点记录"
                    : "请填写查询条件后查询"
                }
              />
            )
          }}
        />
      </Card>

      {/* 新建盘点单弹窗 */}

      <Modal
        title="新建盘点单"
        open={modalOpen}
        onCancel={handleCloseCreate}
        onOk={handleCreate}
        confirmLoading={submitting}
        okText="创建"
        cancelText="取消"
        destroyOnHidden
        width={640}
        maskClosable={!submitting}
        closable={!submitting}
      >
        <Form
          form={form}
          layout="vertical"
          autoComplete="off"
          style={{ marginTop: 24 }}
          initialValues={{
            OrgCode: "",
            Location: "",
            SerialNumbers: "",
            NeedApprove: false
          }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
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
                <Input placeholder="请输入组织编码，例如 005" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                label="库位"
                name="Location"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "请输入库位"
                  }
                ]}
              >
                <Input placeholder="请输入盘点库位" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="盘点序列号"
            name="SerialNumbers"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "请输入盘点序列号"
              }
            ]}
            extra="支持换行、空格、逗号、分号分隔多个序列号。"
          >
            <TextArea
              rows={8}
              placeholder={"请输入序列号，例如：\n3020012345678\n3020012345679"}
              showCount
            />
          </Form.Item>

          <Form.Item name="NeedApprove" valuePropName="checked">
            <Checkbox>创建后自动审批</Checkbox>
          </Form.Item>

          <Text type="secondary">
            自动审批后，系统将更新盘点序列号的库存状态及所属组织。
          </Text>
        </Form>
      </Modal>

      {/* 盘点详情弹窗 */}

      <InventoryCountingDetailModal
        open={detailOpen}
        counting={selectedCounting}
        onClose={handleCloseDetail}
      />
    </div>
  );
}
