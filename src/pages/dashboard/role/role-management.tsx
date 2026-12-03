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
  Tag,
  Typography,
  message
} from "antd";

import type { TableColumnsType, TablePaginationConfig } from "antd";

import {
  DeleteOutlined,
  EyeOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  SafetyOutlined
} from "@ant-design/icons";

import { getRoles, createRole, deleteRole } from "src/api/role";

import { getErrorMessage } from "src/lib/error";

import type { IRoleItem } from "src/types/role";

import RoleFormModal from "src/components/role/role-form-modal";

import type { CreateRoleForm } from "src/components/role/role-form-modal";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------
// 查询条件
// ----------------------------------------------------------------------

type RoleFilters = {
  Keyword: string;
};

const INITIAL_FILTERS: RoleFilters = {
  Keyword: ""
};

// ----------------------------------------------------------------------
// 系统内置角色判断
// ----------------------------------------------------------------------

const isSystemRole = (name?: string) => (name || "").toLowerCase() === "admin";

// ----------------------------------------------------------------------

export default function RoleManagement() {
  const navigate = useNavigate();

  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [roles, setRoles] = useState<IRoleItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 查询条件：编辑中的条件
  const [filters, setFilters] = useState<RoleFilters>({
    ...INITIAL_FILTERS
  });

  // 查询条件：实际生效的条件
  const [queryFilters, setQueryFilters] = useState<RoleFilters>({
    ...INITIAL_FILTERS
  });

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 刷新标识
  const [refreshKey, setRefreshKey] = useState(0);

  // 新建角色弹窗
  const [createOpen, setCreateOpen] = useState(false);

  // ----------------------------------------------------------------------
  // 更新查询条件
  // ----------------------------------------------------------------------

  const updateFilter = <K extends keyof RoleFilters>(
    key: K,
    value: RoleFilters[K]
  ) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  // ----------------------------------------------------------------------
  // 查询角色
  // ----------------------------------------------------------------------

  const fetchRoles = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getRoles({
        pageIndex,
        pageSize,
        keyword: queryFilters.Keyword.trim() || undefined
      });

      setRoles(result.Items || []);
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
    void fetchRoles();
  }, [fetchRoles, refreshKey]);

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
  // 新建角色
  // ----------------------------------------------------------------------

  const openCreateModal = () => {
    setCreateOpen(true);
  };

  // ----------------------------------------------------------------------
  // 提交新建角色
  // ----------------------------------------------------------------------

  const handleCreate = async (values: CreateRoleForm) => {
    setSubmitting(true);

    try {
      await createRole({
        Name: values.Name.trim(),
        Description: values.Description?.trim() || ""
      });

      message.success("角色创建成功");

      setCreateOpen(false);

      // 创建成功后返回第一页并刷新
      setPageIndex(1);
      setRefreshKey((prev) => prev + 1);
    } catch (error) {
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

    setCreateOpen(false);
  };

  // ----------------------------------------------------------------------
  // 删除角色
  // ----------------------------------------------------------------------

  const handleDelete = async (id: string) => {
    try {
      await deleteRole(id);

      message.success("角色已删除");

      // 当前页只有一条数据且不是第一页，返回上一页
      if (roles.length === 1 && pageIndex > 1) {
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

  const columns: TableColumnsType<IRoleItem> = [
    {
      title: "角色名称",
      dataIndex: "Name",
      key: "Name",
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
              fontSize: 17
            }}
          >
            <SafetyOutlined />
          </div>

          <Text strong>{value}</Text>

          {isSystemRole(value) && (
            <Tag color="gold" bordered={false}>
              系统内置
            </Tag>
          )}
        </Space>
      )
    },
    {
      title: "角色描述",
      dataIndex: "Description",
      key: "Description",
      render: (value: string | undefined) =>
        value ? (
          <Text type="secondary">{value}</Text>
        ) : (
          <Text type="secondary">暂无描述</Text>
        )
    },
    {
      title: "操作",
      key: "action",
      width: 160,
      align: "right",
      render: (_, record) => (
        <Space size={0}>
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/system/roles/${record.Id}`)}
          >
            详情
          </Button>

          <Popconfirm
            title="确认删除该角色？"
            description="删除后将无法恢复。"
            onConfirm={() => handleDelete(record.Id)}
            okText="确定"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
              disabled={isSystemRole(record.Name)}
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
            <SafetyOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              角色管理
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              管理系统角色及其访问权限
            </Text>
          </div>
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
        >
          新建角色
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
              角色查询
            </Title>
          </Space>
        </div>

        {/* 查询表单 */}

        <Row gutter={[16, 16]} align="bottom">
          <Col xs={24} sm={16} md={12} lg={8}>
            <div style={{ marginBottom: 6 }}>
              <Text>角色名称</Text>
            </div>

            <Input
              allowClear
              prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
              placeholder="请输入角色名称"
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
      {/* 角色列表 Card */}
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
            角色列表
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

        {/* 角色表格 */}

        <Table<IRoleItem>
          rowKey="Id"
          columns={columns}
          dataSource={roles}
          loading={loading}
          scroll={{ x: 800 }}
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
            emptyText: <Empty description="暂无角色数据" />
          }}
        />
      </Card>

      {/* ================================================================ */}
      {/* 新建角色弹窗 */}
      {/* ================================================================ */}

      <RoleFormModal
        open={createOpen}
        loading={submitting}
        onCancel={handleModalCancel}
        onSubmit={handleCreate}
      />
    </div>
  );
}
