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

export default function PermissionManagement() {
  const navigate = useNavigate();

  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [permissions, setPermissions] = useState<IPermissionItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 查询条件
  const [keyword, setKeyword] = useState("");
  const [module, setModule] = useState("");

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 弹窗
  const [modalOpen, setModalOpen] = useState(false);

  const [editingPermission, setEditingPermission] =
    useState<IPermissionItem | null>(null);

  // ----------------------------------------------------------------------
  // 查询权限
  // ----------------------------------------------------------------------

  const fetchPermissions = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getPermissions({
        pageIndex,
        pageSize,
        keyword: keyword.trim() || undefined,
        module: module.trim() || undefined
      });

      setPermissions(result.Items);
      setTotal(result.TotalCount);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [pageIndex, pageSize, keyword, module]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchPermissions();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchPermissions]);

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

    try {
      const detail = await getPermission(record.Id);

      setEditingPermission(detail);
      setModalOpen(true);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setDetailLoading(false);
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

      await fetchPermissions();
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

      // 当前页只有一条数据时，删除后返回上一页
      if (permissions.length === 1 && pageIndex > 1) {
        setPageIndex((prev) => prev - 1);
      } else {
        await fetchPermissions();
      }
    } catch (error) {
      message.error(getErrorMessage(error));
    }
  };

  // ----------------------------------------------------------------------
  // 搜索
  // ----------------------------------------------------------------------

  const resetFilters = () => {
    setKeyword("");
    setModule("");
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
            loading={detailLoading && false}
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

      {/* 权限列表 */}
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
            权限列表
          </Title>

          <Button
            type="text"
            size="small"
            icon={<ReloadOutlined />}
            loading={loading}
            onClick={fetchPermissions}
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
            <Col xs={24} sm={12} lg={8}>
              <Input
                allowClear
                prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
                placeholder="搜索权限编码、名称或描述"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={8} lg={5}>
              <Input
                allowClear
                placeholder="所属模块"
                value={module}
                onChange={(e) => {
                  setModule(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={4} lg={11}>
              <Space>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={fetchPermissions}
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
        <Table<IPermissionItem>
          rowKey="Id"
          columns={columns}
          dataSource={permissions}
          loading={loading}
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

      {/* 新建 / 编辑权限弹窗 */}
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
