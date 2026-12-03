import { useCallback, useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  Button,
  Card,
  Col,
  Empty,
  Input,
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
  EyeOutlined,
  KeyOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  UserOutlined
} from "@ant-design/icons";

import {
  getUsers,
  createUser,
  deleteUser,
  resetUserPassword
} from "src/api/user";

import { getErrorMessage } from "src/lib/error";

import type { IUserItem } from "src/types/user";

import CreateUserModal from "src/components/user/create-user-modal";
import type { CreateUserForm } from "src/components/user/create-user-modal";

import ResetPasswordModal from "src/components/user/reset-password-modal";
import type { ResetPasswordForm } from "src/components/user/reset-password-modal";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------
// 查询条件
// ----------------------------------------------------------------------

type UserFilters = {
  Keyword: string;
};

const INITIAL_FILTERS: UserFilters = {
  Keyword: ""
};

// ----------------------------------------------------------------------

export default function UserManagement() {
  const navigate = useNavigate();

  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [users, setUsers] = useState<IUserItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 查询条件：用户正在编辑的条件
  const [filters, setFilters] = useState<UserFilters>({
    ...INITIAL_FILTERS
  });

  // 查询条件：实际生效的条件
  const [queryFilters, setQueryFilters] = useState<UserFilters>({
    ...INITIAL_FILTERS
  });

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 刷新标识
  const [refreshKey, setRefreshKey] = useState(0);

  // 弹窗
  const [createOpen, setCreateOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetUser, setResetUser] = useState<IUserItem | null>(null);

  // ----------------------------------------------------------------------
  // 更新查询条件
  // ----------------------------------------------------------------------

  const updateFilter = <K extends keyof UserFilters>(
    key: K,
    value: UserFilters[K]
  ) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  // ----------------------------------------------------------------------
  // 查询用户
  // ----------------------------------------------------------------------

  const fetchUsers = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getUsers({
        pageIndex,
        pageSize,
        keyword: queryFilters.Keyword.trim() || undefined
      });

      setUsers(result.Items || []);
      setTotal(result.TotalCount || 0);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [pageIndex, pageSize, queryFilters]);

  // ----------------------------------------------------------------------
  // 自动加载
  // ----------------------------------------------------------------------

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers, refreshKey]);

  // ----------------------------------------------------------------------
  // 查询
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    setQueryFilters({ ...filters });
    setPageIndex(1);
  };

  // ----------------------------------------------------------------------
  // 重置
  // ----------------------------------------------------------------------

  const handleReset = () => {
    setFilters({ ...INITIAL_FILTERS });
    setQueryFilters({ ...INITIAL_FILTERS });
    setPageIndex(1);
  };

  // ----------------------------------------------------------------------
  // 刷新
  // ----------------------------------------------------------------------

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // ----------------------------------------------------------------------
  // 新建用户
  // ----------------------------------------------------------------------

  const handleCreate = async (values: CreateUserForm) => {
    setSubmitting(true);

    try {
      await createUser({
        UserName: values.UserName,
        DisplayName: values.DisplayName,
        Password: values.Password
      });

      message.success("用户创建成功");

      setCreateOpen(false);

      // 刷新列表
      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  // ----------------------------------------------------------------------
  // 重置密码
  // ----------------------------------------------------------------------

  const openResetModal = (record: IUserItem) => {
    setResetUser(record);
    setResetOpen(true);
  };

  const handleResetPassword = async (values: ResetPasswordForm) => {
    if (!resetUser) return;

    setSubmitting(true);

    try {
      await resetUserPassword(resetUser.Id, {
        NewPassword: values.NewPassword
      });

      message.success("密码重置成功");

      setResetOpen(false);
      setResetUser(null);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelReset = () => {
    if (submitting) return;

    setResetOpen(false);
    setResetUser(null);
  };

  // ----------------------------------------------------------------------
  // 删除用户
  // ----------------------------------------------------------------------

  const handleDelete = async (id: string) => {
    try {
      await deleteUser(id);

      message.success("用户已删除");

      // 当前页只有一条数据且不是第一页，返回上一页
      if (users.length === 1 && pageIndex > 1) {
        setPageIndex((prev) => prev - 1);
      } else {
        setRefreshKey((prev) => prev + 1);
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

    if (nextPageSize !== pageSize) {
      setPageSize(nextPageSize);
      setPageIndex(1);
      return;
    }

    setPageIndex(pagination.current || 1);
  };

  // ----------------------------------------------------------------------
  // 表格列
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<IUserItem> = [
    {
      title: "用户名",
      dataIndex: "UserName",
      key: "UserName",
      width: 320,
      render: (value: string) => (
        <Space size={10}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: "#e6f4ff",
              color: "#1677ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18
            }}
          >
            <UserOutlined />
          </div>

          <Text strong>{value}</Text>
        </Space>
      )
    },
    {
      title: "友好名称",
      dataIndex: "DisplayName",
      key: "DisplayName",
      render: (value: string) =>
        value ? <Text>{value}</Text> : <Text type="secondary">暂无名称</Text>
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
            onClick={() => navigate(`/system/users/${record.Id}`)}
          >
            详情
          </Button>

          <Button
            type="text"
            size="small"
            icon={<KeyOutlined />}
            onClick={() => openResetModal(record)}
          >
            重置密码
          </Button>

          <Popconfirm
            title="确认删除该用户？"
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
          marginBottom: 20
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
              用户管理
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              管理系统用户账号、基本信息及登录凭证
            </Text>
          </div>
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateOpen(true)}
        >
          新建用户
        </Button>
      </div>

      {/* ================================================================ */}
      {/* 查询条件 Card */}
      {/* ================================================================ */}

      <Card
        variant="borderless"
        style={{ marginBottom: 16 }}
        styles={{
          body: {
            padding: 20
          }
        }}
      >
        {/* 查询标题 */}

        <div style={{ marginBottom: 20 }}>
          <Space size={8}>
            <SearchOutlined />

            <Title level={5} style={{ margin: 0 }}>
              用户查询
            </Title>
          </Space>
        </div>

        {/* 查询表单 */}

        <Row gutter={[16, 16]} align="bottom">
          <Col xs={24} sm={16} md={12} lg={8}>
            <div style={{ marginBottom: 6 }}>
              <Text>关键词</Text>
            </div>

            <Input
              allowClear
              prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
              placeholder="请输入用户名或友好名称"
              value={filters.Keyword}
              onChange={(e) => updateFilter("Keyword", e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>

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
      {/* 用户列表 Card */}
      {/* ================================================================ */}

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
            marginBottom: 16
          }}
        >
          <Title level={5} style={{ margin: 0 }}>
            用户列表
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

        {/* 用户表格 */}

        <Table<IUserItem>
          rowKey="Id"
          columns={columns}
          dataSource={users}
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
            emptyText: <Empty description="暂无用户数据" />
          }}
        />
      </Card>

      {/* ================================================================ */}
      {/* 新建用户 */}
      {/* ================================================================ */}

      <CreateUserModal
        open={createOpen}
        loading={submitting}
        onCancel={() => {
          if (!submitting) setCreateOpen(false);
        }}
        onSubmit={handleCreate}
      />

      {/* ================================================================ */}
      {/* 重置密码 */}
      {/* ================================================================ */}

      <ResetPasswordModal
        open={resetOpen}
        loading={submitting}
        user={resetUser}
        onCancel={handleCancelReset}
        onSubmit={handleResetPassword}
      />
    </div>
  );
}
