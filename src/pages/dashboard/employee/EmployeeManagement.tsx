import { useCallback, useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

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
  EyeOutlined,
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

// ----------------------------------------------------------------------

export default function EmployeeManagement() {
  const navigate = useNavigate();

  const [form] = Form.useForm<CreateEmployeeDto>();

  // 员工列表
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);

  // 加载状态
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 查询条件
  const [orgCode, setOrgCode] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");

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
  // 查询员工
  // ----------------------------------------------------------------------

  const fetchEmployees = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getEmployees({
        PageIndex: pageIndex,
        PageSize: pageSize,
        OrgCode: orgCode.trim(),
        Code: code.trim(),
        Name: name.trim(),
        Department: department.trim()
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
  }, [pageIndex, pageSize, orgCode, code, name, department]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchEmployees();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchEmployees]);

  // ----------------------------------------------------------------------
  // 新建员工
  // ----------------------------------------------------------------------

  const openCreateModal = () => {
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
    setDetailLoading(true);

    try {
      const detail = await getEmployee(record.Id);

      setEditingEmployee(detail);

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
      setDetailLoading(false);
    }
  };

  // ----------------------------------------------------------------------
  // 保存员工
  // ----------------------------------------------------------------------

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      setSubmitting(true);

      const params: CreateEmployeeDto = {
        OrgCode: values.OrgCode,
        Code: values.Code,
        Name: values.Name,
        Department: values.Department,
        EmployeeOperations: values.EmployeeOperations || []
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

      await fetchEmployees();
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
        await fetchEmployees();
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
    setCode("");
    setName("");
    setDepartment("");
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

  const columns: TableColumnsType<EmployeeDto> = [
    {
      title: "组织",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 110,
      render: (value: string) => <Tag color="blue">{value}</Tag>
    },
    {
      title: "员工编码",
      dataIndex: "Code",
      key: "Code",
      width: 150,
      render: (value: string) => (
        <Text code copyable>
          {value}
        </Text>
      )
    },
    {
      title: "员工姓名",
      dataIndex: "Name",
      key: "Name",
      width: 150,
      render: (value: string) => <Text strong>{value}</Text>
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
              <Tag key={item.Id} color="processing">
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
      width: 220,
      align: "right",
      render: (_, record) => (
        <Space size={0}>
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/system/employees/${record.Id}`)}
          >
            详情
          </Button>

          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            loading={detailLoading && editingEmployee?.Id === record.Id}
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
        >
          新建员工
        </Button>
      </div>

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
            onClick={fetchEmployees}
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
                prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
                placeholder="组织编码"
                value={orgCode}
                onChange={(e) => {
                  setOrgCode(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Input
                allowClear
                placeholder="员工编码"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Input
                allowClear
                placeholder="员工姓名"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Input
                allowClear
                placeholder="所属部门"
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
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
                    fetchEmployees();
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
        <Table<EmployeeDto>
          rowKey="Id"
          columns={columns}
          dataSource={employees}
          loading={loading}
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
            emptyText: <Empty description="暂无员工数据" />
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
                label="员工编码"
                name="Code"
                rules={[{ required: true, message: "请输入员工编码" }]}
              >
                <Input placeholder="请输入员工编码" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="员工姓名"
                name="Name"
                rules={[{ required: true, message: "请输入员工姓名" }]}
              >
                <Input placeholder="请输入员工姓名" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="所属部门"
                name="Department"
                rules={[{ required: true, message: "请输入所属部门" }]}
              >
                <Input placeholder="请输入所属部门" />
              </Form.Item>
            </Col>
          </Row>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12
            }}
          >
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
                        rules={[{ required: true, message: "请输入工序编码" }]}
                        style={{ marginBottom: 0 }}
                      >
                        <Input placeholder="工序编码" />
                      </Form.Item>
                    </Col>

                    <Col span={10}>
                      <Form.Item
                        {...field}
                        name={[field.name, "OperationName"]}
                        rules={[{ required: true, message: "请输入工序名称" }]}
                        style={{ marginBottom: 0 }}
                      >
                        <Input placeholder="工序名称" />
                      </Form.Item>
                    </Col>

                    <Col span={4}>
                      <Button
                        danger
                        type="text"
                        icon={<DeleteOutlined />}
                        onClick={() => remove(field.name)}
                      />
                    </Col>
                  </Row>
                ))}

                <Button
                  type="dashed"
                  block
                  icon={<PlusOutlined />}
                  onClick={() => add()}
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
