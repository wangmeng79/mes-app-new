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
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  SafetyCertificateOutlined
} from "@ant-design/icons";

import {
  getPermissions,
  getPermission,
  createPermission,
  updatePermission,
  deletePermission
} from "src/api/permission";

import { getErrorMessage } from "src/lib/error";

import type {
  IPermissionItem,
  CreatePermissionDto,
  UpdatePermissionDto
} from "src/types/permission";

import PermissionFormModal from "src/components/permission/permission-form-modal";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------
// 查询条件
// ----------------------------------------------------------------------

type PermissionFilters = {
  Keyword: string;
  Module: string;
};

const INITIAL_FILTERS: PermissionFilters = {
  Keyword: "",
  Module: ""
};

// ----------------------------------------------------------------------

export default function PermissionManagement() {
  const navigate = useNavigate();

  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [permissions, setPermissions] = useState<IPermissionItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 当前正在编辑详情的权限 ID
  const [editingId, setEditingId] = useState<number | null>(null);

  // 查询条件：编辑中的条件
  const [filters, setFilters] = useState<PermissionFilters>({
    ...INITIAL_FILTERS
  });

  // 查询条件：实际生效的条件
  const [queryFilters, setQueryFilters] = useState<PermissionFilters>({
    ...INITIAL_FILTERS
  });

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 刷新标识
  const [refreshKey, setRefreshKey] = useState(0);

  // 弹窗
  const [modalOpen, setModalOpen] = useState(false);

  const [editingPermission, setEditingPermission] =
    useState<IPermissionItem | null>(null);

  // ----------------------------------------------------------------------
  // 更新查询条件
  // ----------------------------------------------------------------------

  const updateFilter = <K extends keyof PermissionFilters>(
    key: K,
    value: PermissionFilters[K]
  ) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  // ----------------------------------------------------------------------
  // 查询权限
  // ----------------------------------------------------------------------

  const fetchPermissions = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getPermissions({
        pageIndex,
        pageSize,
        keyword: queryFilters.Keyword.trim() || undefined,
        module: queryFilters.Module.trim() || undefined
      });

      setPermissions(result.Items || []);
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
    void fetchPermissions();
  }, [fetchPermissions, refreshKey]);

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
  // 新建权限
  // ----------------------------------------------------------------------

  const openCreateModal = () => {
    setEditingPermission(null);
    setModalOpen(true);
  };

  // ----------------------------------------------------------------------
  // 编辑权限
  // ----------------------------------------------------------------------

  const openEditModal = async (record: IPermissionItem) => {
    setDetailLoading(true);
    setEditingId(record.Id);

    try {
      const detail = await getPermission(record.Id);

      setEditingPermission(detail);
      setModalOpen(true);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setDetailLoading(false);
      setEditingId(null);
    }
  };

  // ----------------------------------------------------------------------
  // 保存权限
  // ----------------------------------------------------------------------

  const handleSubmit = async (params: CreatePermissionDto) => {
    setSubmitting(true);

    try {
      if (editingPermission) {
        const updateParams: UpdatePermissionDto = params;

        await updatePermission(editingPermission.Id, updateParams);

        message.success("权限修改成功");
      } else {
        await createPermission(params);

        message.success("权限创建成功");
      }

      setModalOpen(false);
      setEditingPermission(null);

      // 保存成功后回到第一页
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

    setModalOpen(false);
    setEditingPermission(null);
  };

  // ----------------------------------------------------------------------
  // 删除权限
  // ----------------------------------------------------------------------

  const handleDelete = async (id: number) => {
    try {
      await deletePermission(id);

      message.success("权限已删除");

      // 当前页只有一条数据且不是第一页，返回上一页
      if (permissions.length === 1 && pageIndex > 1) {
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

  const columns: TableColumnsType<IPermissionItem> = [
    {
      title: "所属模块",
      dataIndex: "Module",
      key: "Module",
      width: 150,
      render: (value?: string) =>
        value ? (
          <Tag color="success" variant="solid">
            {value}
          </Tag>
        ) : (
          <Text type="secondary">未分类</Text>
        )
    },
    {
      title: "权限名称",
      dataIndex: "Name",
      key: "Name",
      width: 200,
      render: (value: string) => <Text strong>{value}</Text>
    },
    {
      title: "权限编码",
      dataIndex: "Code",
      key: "Code",
      width: 260,
      render: (value: string) => (
        <Text code copyable={{ tooltips: ["复制", "已复制"] }}>
          {value}
        </Text>
      )
    },
    {
      title: "权限描述",
      dataIndex: "Description",
      key: "Description",
      ellipsis: {
        showTitle: true
      },
      render: (value?: string) =>
        value ? (
          <Text type="secondary">{value}</Text>
        ) : (
          <Text type="secondary">暂无描述</Text>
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
            onClick={() => navigate(`/system/permissions/${record.Id}`)}
          >
            详情
          </Button>

          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            loading={detailLoading && editingId === record.Id}
            disabled={detailLoading}
            onClick={() => openEditModal(record)}
          >
            编辑
          </Button>

          <Popconfirm
            title="确认删除该权限？"
            description="如果权限仍关联角色，需要先移除角色权限关联。"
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
              disabled={detailLoading}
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
            <SafetyCertificateOutlined />
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              权限管理
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              管理系统权限、功能访问范围及角色授权
            </Text>
          </div>
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
        >
          新建权限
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
              权限查询
            </Title>
          </Space>
        </div>

        {/* 查询表单 */}

        <Row gutter={[16, 16]} align="bottom">
          <Col xs={24} sm={12} lg={8}>
            <div style={{ marginBottom: 6 }}>
              <Text>关键词</Text>
            </div>

            <Input
              allowClear
              prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
              placeholder="搜索权限编码、名称或描述"
              value={filters.Keyword}
              onChange={(e) => updateFilter("Keyword", e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <div style={{ marginBottom: 6 }}>
              <Text>所属模块</Text>
            </div>

            <Input
              allowClear
              placeholder="请输入所属模块"
              value={filters.Module}
              onChange={(e) => updateFilter("Module", e.target.value)}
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
      {/* 权限列表 Card */}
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
            权限列表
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

        {/* 权限表格 */}

        <Table<IPermissionItem>
          rowKey="Id"
          columns={columns}
          dataSource={permissions}
          loading={loading}
          scroll={{ x: 1100 }}
          onChange={handleTableChange}
          rowClassName={() => "permission-table-row"}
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
            emptyText: <Empty description="暂无权限数据" />
          }}
        />
      </Card>

      {/* ================================================================ */}
      {/* 新建 / 编辑权限弹窗 */}
      {/* ================================================================ */}

      <PermissionFormModal
        open={modalOpen}
        loading={submitting}
        permission={editingPermission}
        onCancel={handleModalCancel}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
