import { useCallback, useEffect, useState } from "react";


import {
  Button,
  Card,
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
  SearchOutlined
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
const { TextArea } = Input;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------

interface CreateFormValues {
  OrgCode: string;
  Location: string;
  SerialNumbers: string;
  NeedApprove: boolean;
}

// ----------------------------------------------------------------------

export default function InventoryCountingManagement() {


  const [form] = Form.useForm<CreateFormValues>();

  // 盘点单列表
  const [countings, setCountings] = useState<InventoryCountingDto[]>([]);

  // 加载状态
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // 查询条件
  const [countingId, setCountingId] = useState("");
  const [itemCode, setItemCode] = useState("");
  const [itemName, setItemName] = useState("");
  const [sn, setSn] = useState("");

  const [dateRange, setDateRange] = useState<
    [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  >(null);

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
        PageIndex: pageIndex,
        PageSize: pageSize,
        Id: countingId ? Number(countingId) : undefined,
        ItemCode: itemCode.trim() || undefined,
        ItemName: itemName.trim() || undefined,
        Sn: sn.trim() || undefined,
        StartDate: dateRange?.[0]?.format("YYYY-MM-DD") || undefined,
        EndDate: dateRange?.[1]?.format("YYYY-MM-DD") || undefined
      };

      if (
        countingId &&
        (!Number.isInteger(Number(countingId)) || Number(countingId) <= 0)
      ) {
        throw new Error("盘点单 ID 必须是正整数");
      }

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
  }, [pageIndex, pageSize, countingId, itemCode, itemName, sn, dateRange]);

  useEffect(() => {
    fetchCountings();
  }, [fetchCountings]);

  // ----------------------------------------------------------------------
  // 新建盘点单
  // ----------------------------------------------------------------------

  const openCreateModal = () => {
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

      setSubmitting(true);

      const params: CreateInventoryCountingRequest = {
        OrgCode: values.OrgCode.trim(),
        Location: values.Location.trim(),
        SerialNumbers: serialNumbers,
        NeedApprove: values.NeedApprove
      };

      const result = await createInventoryCounting(params);

      if (!result.Success) {
        throw new Error(result.Message || "创建盘点单失败");
      }

      message.success("盘点单创建成功");

      setModalOpen(false);

      setPageIndex(1);

      // 新建后刷新列表
      if (pageIndex === 1) {
        await fetchCountings();
      }
    } catch (error) {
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

      if (countings.length === 1 && pageIndex > 1) {
        setPageIndex((prev) => prev - 1);
      } else {
        await fetchCountings();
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

      await fetchCountings();
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setApprovingId(null);
    }
  };

  // ----------------------------------------------------------------------
  // 查看详情
  // ----------------------------------------------------------------------

  const openDetail = (record: InventoryCountingDto) => {
    setSelectedCounting(record);
    setDetailOpen(true);
  };

  // ----------------------------------------------------------------------
  // 搜索
  // ----------------------------------------------------------------------

  const resetFilters = () => {
    setCountingId("");
    setItemCode("");
    setItemName("");
    setSn("");
    setDateRange(null);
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
      width: 110
    },
    {
      title: "创建时间",
      dataIndex: "CreatedDate",
      key: "CreatedDate",
      width: 170,
      render: (value: string) =>
        value ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : "-"
    },
    {
      title: "审批状态",
      key: "ApprovalStatus",
      width: 110,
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
      align: "right",
      render: (_, record) => (
        <Space size={0}>
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => openDetail(record)}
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
              >
                <Button
                  type="text"
                  size="small"
                  icon={<CheckCircleOutlined />}
                  loading={approvingId === record.Id}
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
                okButtonProps={{ danger: true }}
              >
                <Button
                  type="text"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  loading={deletingId === record.Id}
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
          onClick={openCreateModal}
        >
          新建盘点单
        </Button>
      </div>

      {/* 盘点单列表 */}

      <Card
        variant="borderless"
        styles={{
          body: {
            padding: 20
          }
        }}
      >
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
            盘点单列表
          </Title>

          <Button
            type="text"
            size="small"
            icon={<ReloadOutlined />}
            loading={loading}
            onClick={fetchCountings}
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
            <Col xs={24} sm={12} lg={6}>
              <Input
                allowClear
                placeholder="盘点单号"
                value={countingId}
                onChange={(e) => {
                  setCountingId(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Input
                allowClear
                placeholder="商品编码"
                value={itemCode}
                onChange={(e) => {
                  setItemCode(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Input
                allowClear
                placeholder="商品名称"
                value={itemName}
                onChange={(e) => {
                  setItemName(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Input
                allowClear
                placeholder="序列号"
                value={sn}
                onChange={(e) => {
                  setSn(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} lg={12}>
              <DatePicker.RangePicker
                style={{ width: "100%" }}
                value={dateRange}
                onChange={(value) => {
                  setDateRange(value);
                  setPageIndex(1);
                }}
                placeholder={["开始日期", "结束日期"]}
              />
            </Col>

            <Col span={24}>
              <Space>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={() => {
                    setPageIndex(1);
                    fetchCountings();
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
            emptyText: <Empty description="暂无盘点记录" />
          }}
        />
      </Card>

      {/* 新建盘点单弹窗 */}

      <Modal
        title="新建盘点单"
        open={modalOpen}
        onCancel={() => {
          if (!submitting) {
            setModalOpen(false);
            form.resetFields();
          }
        }}
        onOk={handleCreate}
        confirmLoading={submitting}
        okText="创建"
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
                rules={[{ required: true, message: "请输入组织编码" }]}
              >
                <Input placeholder="请输入组织编码" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="库位"
                name="Location"
                rules={[{ required: true, message: "请输入库位" }]}
              >
                <Input placeholder="请输入盘点库位" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="盘点序列号"
            name="SerialNumbers"
            rules={[{ required: true, message: "请输入盘点序列号" }]}
            extra="支持换行、空格、逗号、分号分隔多个序列号。"
          >
            <TextArea
              rows={8}
              placeholder={"请输入序列号，例如：\n3020012345678\n3020012345679"}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="NeedApprove"
            valuePropName="checked"
            initialValue={false}
          >
            <label style={{ cursor: "pointer" }}>
              <input
                type="checkbox"
                style={{ marginRight: 8 }}
                defaultChecked={false}
                onChange={(e) => {
                  form.setFieldValue("NeedApprove", e.target.checked);
                }}
              />
              创建后自动审批
            </label>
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
        onClose={() => {
          setDetailOpen(false);
          setSelectedCounting(null);
        }}
      />
    </div>
  );
}
