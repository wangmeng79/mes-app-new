import { useCallback, useEffect, useState } from "react";

import {
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Row,
  Space,
  Table,
  Typography,
  message
} from "antd";

import type { TableColumnsType, TablePaginationConfig } from "antd";

import {
    DeleteOutlined,
  FileTextOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined
} from "@ant-design/icons";

import dayjs from "dayjs";

import {
  createWorkSheet,
  deleteWorkSheet,
  getWorkSheets
} from "src/api/work-sheet";

import { getErrorMessage } from "src/lib/error";

import type {
  IWorkSheetItem,
  GetWorkSheetsRequest,
  CreateWorkSheetRequest
} from "src/types/work-sheet";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { TextArea } = Input;

const DEFAULT_PAGE_SIZE = 10;

const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm:ss";

// ----------------------------------------------------------------------
// 创建空查询条件
// ----------------------------------------------------------------------

const createEmptyFilters = (): GetWorkSheetsRequest => ({
  PageIndex: 1,
  PageSize: DEFAULT_PAGE_SIZE,
  Sn: "",
  SerialNumberOperationId: undefined,
  OrgCode: "",
  EmployeeCode: undefined,
  StartDate: "",
  EndDate: ""
});

// ----------------------------------------------------------------------

export default function WorkSheetManagement() {
  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [workSheets, setWorkSheets] = useState<IWorkSheetItem[]>([]);
  const [loading, setLoading] = useState(false);

  // 编辑中的查询条件
  const [filters, setFilters] =
    useState<GetWorkSheetsRequest>(createEmptyFilters);

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] =
    useState<GetWorkSheetsRequest>(createEmptyFilters);

  const [searchKey, setSearchKey] = useState(0);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 创建弹窗
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const [createForm, setCreateForm] = useState({
    OrgCode: "",
    SerialNumberOperationIds: "",
    EmployeeCode: ""
  });

  // ----------------------------------------------------------------------
  // 查询工时记录
  // ----------------------------------------------------------------------

  const fetchWorkSheets = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getWorkSheets({
        ...queryFilters,
        PageIndex: pageIndex,
        PageSize: pageSize
      });

      if (!result.Success) {
        throw new Error("查询工时记录失败");
      }

      setWorkSheets(result.WorkSheets || []);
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
    const orgCode = queryFilters.OrgCode?.trim();

    if (!orgCode || !queryFilters.StartDate || !queryFilters.EndDate) {
      setWorkSheets([]);
      setTotal(0);
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchWorkSheets();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchWorkSheets, searchKey, queryFilters]);

  // ----------------------------------------------------------------------
  // 搜索
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    // 组织编码必填
    const orgCode = filters.OrgCode.trim();

    if (!orgCode) {
      message.warning("请输入组织编码");
      return;
    }

    // 起止时间必填
    if (!filters.StartDate || !filters.EndDate) {
      message.warning("请选择开始时间和结束时间");
      return;
    }

    const startDate = dayjs(filters.StartDate);
    const endDate = dayjs(filters.EndDate);

    if (!startDate.isValid() || !endDate.isValid()) {
      message.warning("请选择有效的日期时间");
      return;
    }

    // 结束时间必须晚于开始时间
    if (!endDate.isAfter(startDate)) {
      message.warning("结束时间必须晚于开始时间");
      return;
    }

    setQueryFilters({
      ...filters,
      OrgCode: orgCode,
      StartDate: startDate.format(DATE_TIME_FORMAT),
      EndDate: endDate.format(DATE_TIME_FORMAT)
    });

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
    setWorkSheets([]);
    setTotal(0);
  };

  // ----------------------------------------------------------------------
  // 刷新
  // ----------------------------------------------------------------------

  const handleRefresh = () => {
    if (
      !queryFilters.OrgCode?.trim() ||
      !queryFilters.StartDate ||
      !queryFilters.EndDate
    ) {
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
  // 打开创建弹窗
  // ----------------------------------------------------------------------

  const handleOpenCreate = () => {
    setCreateForm({
      OrgCode: queryFilters.OrgCode || "",
      SerialNumberOperationIds: "",
      EmployeeCode: ""
    });

    setCreateOpen(true);
  };

  // ----------------------------------------------------------------------
  // 创建工时记录
  // ----------------------------------------------------------------------

  const handleCreate = async () => {
    const operationIds = createForm.SerialNumberOperationIds.split(/[,，;\s]+/)
      .map((item) => Number(item.trim()))
      .filter((item) => Number.isInteger(item) && item > 0);

    const employeeCode = createForm.EmployeeCode.trim();

    if (!createForm.OrgCode.trim()) {
      message.warning("请输入组织代码");
      return;
    }

    if (operationIds.length === 0) {
      message.warning("请输入有效的工序记录 ID");
      return;
    }

    if (!employeeCode) {
      message.warning("请输入员工编号");
      return;
    }

    const request: CreateWorkSheetRequest = {
      OrgCode: createForm.OrgCode.trim(),
      SerialNumberOperationIds: [...new Set(operationIds)],
      EmployeeCode: employeeCode
    };

    setCreating(true);

    try {
      const result = await createWorkSheet(request);

      if (!result.Success) {
        throw new Error("创建工时记录失败");
      }

      message.success("工时记录创建成功");

      setCreateOpen(false);
      setPageIndex(1);
      setSearchKey((prev) => prev + 1);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setCreating(false);
    }
  };

  // ----------------------------------------------------------------------
  // 删除工时记录
  // ----------------------------------------------------------------------

  const handleDelete = async (id: number) => {
    setDeletingId(id);

    try {
      await deleteWorkSheet(id);

      message.success("工时记录删除成功");

      // 当前页只有一条数据，且不是第一页
      // 删除后自动返回上一页
      if (workSheets.length === 1 && pageIndex > 1) {
        setPageIndex((prev) => prev - 1);
      } else {
        // 保持当前页，重新查询
        setSearchKey((prev) => prev + 1);
      }
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  };

  // ----------------------------------------------------------------------
  // 表格列
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<IWorkSheetItem> = [
    {
      title: "组织",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 90
    },
    {
      title: "员工编号",
      dataIndex: "EmployeeCode",
      key: "EmployeeCode",
      width: 120
    },
    {
      title: "员工姓名",
      dataIndex: "EmployeeName",
      key: "EmployeeName",
      width: 120
    },
    {
      title: "部门",
      dataIndex: "Department",
      key: "Department",
      width: 120,
      render: (value: string) => value || "-"
    },
    {
      title: "序列号",
      dataIndex: "Sn",
      key: "Sn",
      width: 150,
      render: (value: string) => value || "-"
    },
    {
      title: "物料编码",
      dataIndex: "ItemCode",
      key: "ItemCode",
      width: 140,
      render: (value: string) => value || "-"
    },
    {
      title: "物料名称",
      dataIndex: "ItemName",
      key: "ItemName",
      width: 180,
      render: (value: string) => value || "-"
    },

    {
      title: "计件条码 ID",
      dataIndex: "SerialNumberOperationId",
      key: "SerialNumberOperationId",
      width: 150,
      render: (value: string) => value || "-"
    },
    {
      title: "工序编码",
      dataIndex: "OperationCode",
      key: "OperationCode",
      width: 120,
      render: (value: string) => value || "-"
    },
    {
      title: "工序名称",
      dataIndex: "OperationName",
      key: "OperationName",
      width: 150,
      render: (value: string) => value || "-"
    },
    {
      title: "工时",
      dataIndex: "WorkingHour",
      key: "WorkingHour",
      width: 100,
      align: "right",
      render: (value: number) => Number(value || 0).toFixed(2)
    },
    {
      title: "计件工资",
      dataIndex: "PieceRate",
      key: "PieceRate",
      width: 110,
      align: "right",
      render: (value: number) => Number(value || 0).toFixed(2)
    },
    {
      title: "创建时间",
      dataIndex: "CreatedOn",
      key: "CreatedOn",
      width: 170,
      render: (value: string) =>
        value ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : "-"
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      fixed: "right",
      align: "center",
      render: (_, record) => (
        <Popconfirm
          title="删除工时记录"
          description={`确定删除工时记录 ${record.Id} 吗？`}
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
            danger
            size="small"
            icon={<DeleteOutlined />}
            loading={deletingId === record.Id}
            disabled={deletingId !== null && deletingId !== record.Id}
          >
            删除
          </Button>
        </Popconfirm>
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
            <FileTextOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              工时记录
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              查询和管理员工生产工序工时记录
            </Text>
          </div>
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenCreate}
        >
          创建工时
        </Button>
      </div>

      {/* 查询条件 */}

      {/* 查询条件 */}
      <Card
        title={
          <Space>
            <SearchOutlined />
            <span>工时记录查询</span>
          </Space>
        }
        variant="borderless"
        style={{ marginBottom: 20 }}
      >
        <Space orientation="vertical" size={18} style={{ width: "100%" }}>
          {/* 第一行：基础查询条件 */}
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>
                组织编码 <Text type="danger">*</Text>
              </div>

              <Input
                allowClear
                placeholder="请输入组织编码"
                value={filters.OrgCode}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    OrgCode: event.target.value
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>员工编号</div>

              <Input
                allowClear
                placeholder="请输入员工编号"
                value={filters.EmployeeCode}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    EmployeeCode: event.target.value || undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>序列号</div>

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

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>计件条码 ID</div>

              <InputNumber
                style={{ width: "100%" }}
                min={1}
                precision={0}
                placeholder="请输入计件条码 ID"
                value={filters.SerialNumberOperationId}
                onChange={(value) =>
                  setFilters((prev) => ({
                    ...prev,
                    SerialNumberOperationId: value ?? undefined
                  }))
                }
                onPressEnter={handleSearch}
              />
            </Col>
          </Row>

          {/* 第二行：统计时间和操作按钮 */}
          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24} md={15} lg={16}>
              <div style={{ marginBottom: 8 }}>
                统计时间 <Text type="danger">*</Text>
              </div>

              <RangePicker
                style={{ width: "100%" }}
                allowClear
                showTime={{
                  format: "HH:mm:ss",
                  defaultValue: [
                    dayjs("00:00:00", "HH:mm:ss"),
                    dayjs("23:59:59", "HH:mm:ss")
                  ]
                }}
                format={DATE_TIME_FORMAT}
                placeholder={["开始时间（必填）", "结束时间（必填）"]}
                value={
                  filters.StartDate && filters.EndDate
                    ? [dayjs(filters.StartDate), dayjs(filters.EndDate)]
                    : null
                }
                onChange={(dates) =>
                  setFilters((prev) => ({
                    ...prev,
                    StartDate: dates?.[0]
                      ? dates[0].format(DATE_TIME_FORMAT)
                      : "",
                    EndDate: dates?.[1] ? dates[1].format(DATE_TIME_FORMAT) : ""
                  }))
                }
              />
            </Col>

            <Col xs={24} md={9} lg={8}>
              <Space
                wrap
                style={{
                  width: "100%",
                  justifyContent: "flex-end"
                }}
              >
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
                >
                  刷新
                </Button>
              </Space>
            </Col>
          </Row>

          {/* 查询说明 */}
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              <Text type="danger">*</Text>
              组织编码、开始时间和结束时间为必填项，时间精确到秒。
            </Text>
          </div>
        </Space>
      </Card>

      {/* 工时记录列表 */}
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
            工时记录列表
          </Title>

          <Button
            type="text"
            size="small"
            icon={<ReloadOutlined />}
            loading={loading}
            onClick={handleRefresh}
          >
            刷新
          </Button>
        </div>

        {/* 工时记录表格 */}
        <Table<IWorkSheetItem>
          rowKey="Id"
          columns={columns}
          dataSource={workSheets}
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 1600 }}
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
                  queryFilters.OrgCode &&
                  queryFilters.StartDate &&
                  queryFilters.EndDate
                    ? "暂无工时记录"
                    : "请填写查询条件后查询"
                }
              />
            )
          }}
        />
      </Card>

      {/* 创建工时弹窗 */}
      <Modal
        title="创建工时记录"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={handleCreate}
        confirmLoading={creating}
        destroyOnHidden
        okText="创建"
        cancelText="取消"
      >
        <Space orientation="vertical" size={16} style={{ width: "100%" }}>
          <div>
            <Text strong>组织代码</Text>

            <Input
              style={{ marginTop: 8 }}
              placeholder="请输入组织代码，例如 005"
              value={createForm.OrgCode}
              onChange={(event) =>
                setCreateForm((prev) => ({
                  ...prev,
                  OrgCode: event.target.value
                }))
              }
            />
          </div>

          <div>
            <Text strong>工序记录 ID</Text>

            <TextArea
              style={{ marginTop: 8 }}
              rows={3}
              placeholder="请输入工序记录 ID，多个 ID 使用逗号、分号或换行分隔"
              value={createForm.SerialNumberOperationIds}
              onChange={(event) =>
                setCreateForm((prev) => ({
                  ...prev,
                  SerialNumberOperationIds: event.target.value
                }))
              }
            />
          </div>

          <div>
            <Text strong>员工编号</Text>

            <TextArea
              style={{ marginTop: 8 }}
              rows={2}
              placeholder="请输入员工编号，多个员工使用分号分隔，例如 E001;E002"
              value={createForm.EmployeeCode}
              onChange={(event) =>
                setCreateForm((prev) => ({
                  ...prev,
                  EmployeeCode: event.target.value
                }))
              }
            />
          </div>
        </Space>
      </Modal>
    </div>
  );
}
