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
  Space,
  Table,
  Tag,
  Typography,
  message
} from "antd";

import type { TableColumnsType, TablePaginationConfig } from "antd";

import {
  ApartmentOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  UserOutlined
} from "@ant-design/icons";

import {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee
} from "src/api/employee";

import { getErrorMessage } from "src/lib/error";

import type {
  EmployeeDto,
  CreateEmployeeDto,
  UpdateEmployeeDto
} from "src/types/employee";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;
const SEARCH_DEBOUNCE = 300;

// ----------------------------------------------------------------------
// 查询条件
// ----------------------------------------------------------------------

interface EmployeeFilters {
  OrgCode: string;
  Code: string;
  Name: string;
  Department: string;
}

const createEmptyFilters = (): EmployeeFilters => ({
  OrgCode: "",
  Code: "",
  Name: "",
  Department: ""
});

// ----------------------------------------------------------------------

export default function EmployeeManagement() {
  const [form] = Form.useForm<CreateEmployeeDto>();

  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailLoadingId, setDetailLoadingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // 当前编辑的查询条件
  const [filters, setFilters] = useState<EmployeeFilters>(createEmptyFilters);

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] =
    useState<EmployeeFilters>(createEmptyFilters);

  // 查询触发标识
  const [searchKey, setSearchKey] = useState(0);

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 弹窗
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeDto | null>(
    null
  );

  // ----------------------------------------------------------------------
  // 查询条件判断
  // ----------------------------------------------------------------------

  const hasQueryConditions = Object.values(queryFilters).some(
    (value) => value.trim() !== ""
  );

  // ----------------------------------------------------------------------
  // 修改查询条件
  // ----------------------------------------------------------------------

  const handleFilterChange = (field: keyof EmployeeFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  // ----------------------------------------------------------------------
  // 查询员工
  // ----------------------------------------------------------------------

  const fetchEmployees = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getEmployees({
        PageIndex: pageIndex,
        PageSize: pageSize,
        OrgCode: queryFilters.OrgCode.trim(),
        Code: queryFilters.Code.trim(),
        Name: queryFilters.Name.trim(),
        Department: queryFilters.Department.trim()
      });

      if (!result.Success) {
        throw new Error(result.Message || "获取员工列表失败");
      }

      setEmployees(result.Employees || []);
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
      setEmployees([]);
      setTotal(0);
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchEmployees();
    }, SEARCH_DEBOUNCE);

    return () => window.clearTimeout(timer);
  }, [fetchEmployees, searchKey, hasQueryConditions]);

  // ----------------------------------------------------------------------
  // 查询
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    const nextFilters: EmployeeFilters = {
      OrgCode: filters.OrgCode.trim(),
      Code: filters.Code.trim(),
      Name: filters.Name.trim(),
      Department: filters.Department.trim()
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

    setSearchKey((prev) => prev + 1);

    setEmployees([]);
    setTotal(0);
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
  // 新建员工
  // ----------------------------------------------------------------------

  const openCreateModal = () => {
    if (detailLoadingId !== null || submitting) return;

    setEditingEmployee(null);

    form.resetFields();

    form.setFieldsValue({
      OrgCode: "",
      Code: "",
      Name: "",
      Department: "",
      EmployeeOperations: []
    });

    setModalOpen(true);
  };

  // ----------------------------------------------------------------------
  // 编辑员工
  // ----------------------------------------------------------------------

  const openEditModal = async (record: EmployeeDto) => {
    if (detailLoadingId !== null || submitting) return;

    setDetailLoadingId(record.Id);

    try {
      const detail = await getEmployee(record.Id);

      setEditingEmployee(detail);

      form.resetFields();

      form.setFieldsValue({
        OrgCode: detail.OrgCode,
        Code: detail.Code,
        Name: detail.Name,
        Department: detail.Department,
        EmployeeOperations: (detail.EmployeeOperations || []).map((item) => ({
          OperationCode: item.OperationCode,
          OperationName: item.OperationName
        }))
      });

      setModalOpen(true);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setDetailLoadingId(null);
    }
  };

  // ----------------------------------------------------------------------
  // 保存员工
  // ----------------------------------------------------------------------

  const handleSubmit = async () => {
    if (submitting) return;

    try {
      const values = await form.validateFields();

      setSubmitting(true);

      const params: CreateEmployeeDto = {
        OrgCode: values.OrgCode.trim(),
        Code: values.Code.trim(),
        Name: values.Name.trim(),
        Department: values.Department.trim(),
        EmployeeOperations: (values.EmployeeOperations || []).map((item) => ({
          OperationCode: item.OperationCode.trim(),
          OperationName: item.OperationName.trim()
        }))
      };

      if (editingEmployee) {
        const updateParams: UpdateEmployeeDto = params;

        await updateEmployee(editingEmployee.Id, updateParams);

        message.success("员工修改成功");
      } else {
        await createEmployee(params);

        message.success("员工创建成功");
      }

      setModalOpen(false);
      setEditingEmployee(null);

      form.resetFields();

      // 保存成功后回到第一页
      setPageIndex(1);
      setSearchKey((prev) => prev + 1);
    } catch (error) {
      // Ant Design 表单校验错误不显示接口错误提示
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
    setEditingEmployee(null);

    form.resetFields();
  };

  // ----------------------------------------------------------------------
  // 删除员工
  // ----------------------------------------------------------------------

  const handleDelete = async (id: number) => {
    try {
      await deleteEmployee(id);

      message.success("员工已删除");

      if (employees.length === 1 && pageIndex > 1) {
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
    } else {
      setPageIndex(nextPageIndex);
    }

    setPageSize(nextPageSize);
  };

  // ----------------------------------------------------------------------
  // 表格列
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<EmployeeDto> = [
    {
      title: "组织",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 110,
      render: (value: string) => (
        <Tag color="blue" bordered={false}>
          {value || "-"}
        </Tag>
      )
    },
    {
      title: "员工编号",
      dataIndex: "Code",
      key: "Code",
      width: 150,
      render: (value: string) => (
        <Text code copyable>
          {value || "-"}
        </Text>
      )
    },
    {
      title: "员工姓名",
      dataIndex: "Name",
      key: "Name",
      width: 150,
      render: (value: string) => <Text strong>{value || "-"}</Text>
    },
    {
      title: "所属部门",
      dataIndex: "Department",
      key: "Department",
      width: 180,
      render: (value?: string) => value || <Text type="secondary">未分配</Text>
    },
    {
      title: "负责工序",
      dataIndex: "EmployeeOperations",
      key: "EmployeeOperations",
      render: (operations: EmployeeDto["EmployeeOperations"]) =>
        operations?.length ? (
          <Space size={[4, 4]} wrap>
            {operations.map((item) => (
              <Tag key={item.Id} color="processing" bordered={false}>
                {item.OperationName || item.OperationCode}
              </Tag>
            ))}
          </Space>
        ) : (
          <Text type="secondary">暂无工序</Text>
        )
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
            loading={detailLoadingId === record.Id}
            disabled={detailLoadingId !== null && detailLoadingId !== record.Id}
            onClick={() => openEditModal(record)}
          >
            编辑
          </Button>

          <Popconfirm
            title="确认删除该员工？"
            description="删除后将无法恢复，请谨慎操作。"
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
              disabled={detailLoadingId !== null || submitting}
            >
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
            <UserOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              员工管理
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              管理员工基本信息、所属部门及负责工序
            </Text>
          </div>
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
          disabled={detailLoadingId !== null || submitting}
        >
          新建员工
        </Button>
      </div>

      {/* 查询条件 */}

      <Card
        title={
          <Space>
            <SearchOutlined />
            <span>员工查询</span>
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
                onChange={(e) => handleFilterChange("OrgCode", e.target.value)}
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>员工编号</div>

              <Input
                allowClear
                placeholder="请输入员工编号"
                value={filters.Code}
                onChange={(e) => handleFilterChange("Code", e.target.value)}
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>员工姓名</div>

              <Input
                allowClear
                placeholder="请输入员工姓名"
                value={filters.Name}
                onChange={(e) => handleFilterChange("Name", e.target.value)}
                onPressEnter={handleSearch}
              />
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>所属部门</div>

              <Input
                allowClear
                placeholder="请输入所属部门"
                value={filters.Department}
                onChange={(e) =>
                  handleFilterChange("Department", e.target.value)
                }
                onPressEnter={handleSearch}
              />
            </Col>
          </Row>

          {/* 第二行：操作按钮 */}

          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24}>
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
        </Space>
      </Card>

      {/* 员工列表 */}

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
            员工列表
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

        {/* 员工表格 */}

        <Table<EmployeeDto>
          rowKey="Id"
          columns={columns}
          dataSource={employees}
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 1100 }}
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
                  hasQueryConditions ? "暂无员工数据" : "请填写查询条件后查询"
                }
              />
            )
          }}
        />
      </Card>

      {/* 新建 / 编辑员工弹窗 */}

      <Modal
        title={editingEmployee ? "编辑员工" : "新建员工"}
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
                <Input placeholder="请输入组织编码" disabled={submitting} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                label="员工编号"
                name="Code"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "请输入员工编号"
                  }
                ]}
              >
                <Input placeholder="请输入员工编号" disabled={submitting} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                label="员工姓名"
                name="Name"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "请输入员工姓名"
                  }
                ]}
              >
                <Input placeholder="请输入员工姓名" disabled={submitting} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                label="所属部门"
                name="Department"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "请输入所属部门"
                  }
                ]}
              >
                <Input placeholder="请输入所属部门" disabled={submitting} />
              </Form.Item>
            </Col>
          </Row>

          {/* 负责工序 */}

          <div style={{ marginBottom: 12 }}>
            <Text strong>
              <ApartmentOutlined style={{ marginRight: 8 }} />
              负责工序
            </Text>
          </div>

          <Form.List name="EmployeeOperations">
            {(fields, { add, remove }) => (
              <Space direction="vertical" style={{ width: "100%" }} size={12}>
                {fields.map((field) => (
                  <Row key={field.key} gutter={12} align="middle">
                    <Col span={10}>
                      <Form.Item
                        {...field}
                        name={[field.name, "OperationCode"]}
                        rules={[
                          {
                            required: true,
                            whitespace: true,
                            message: "请输入工序编码"
                          }
                        ]}
                        style={{ marginBottom: 0 }}
                      >
                        <Input placeholder="工序编码" disabled={submitting} />
                      </Form.Item>
                    </Col>

                    <Col span={10}>
                      <Form.Item
                        {...field}
                        name={[field.name, "OperationName"]}
                        rules={[
                          {
                            required: true,
                            whitespace: true,
                            message: "请输入工序名称"
                          }
                        ]}
                        style={{ marginBottom: 0 }}
                      >
                        <Input placeholder="工序名称" disabled={submitting} />
                      </Form.Item>
                    </Col>

                    <Col span={4}>
                      <Button
                        danger
                        type="text"
                        icon={<DeleteOutlined />}
                        disabled={submitting}
                        onClick={() => remove(field.name)}
                      />
                    </Col>
                  </Row>
                ))}

                <Button
                  type="dashed"
                  block
                  icon={<PlusOutlined />}
                  disabled={submitting}
                  onClick={() =>
                    add({
                      OperationCode: "",
                      OperationName: ""
                    })
                  }
                >
                  添加工序
                </Button>
              </Space>
            )}
          </Form.List>
        </Form>
      </Modal>
    </div>
  );
}
