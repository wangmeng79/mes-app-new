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
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  SafetyOutlined,
  EyeOutlined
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

export default function RoleManagement() {
  const navigate = useNavigate();

  // ----------------------------------------------------------------------
  // State
  // ----------------------------------------------------------------------

  const [roles, setRoles] = useState<IRoleItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 查询条件
  const [keyword, setKeyword] = useState("");

  // 分页
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // 新建角色弹窗
  const [createOpen, setCreateOpen] = useState(false);

  // ----------------------------------------------------------------------
  // 查询角色
  // ----------------------------------------------------------------------

  const fetchRoles = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getRoles({
        pageIndex,
        pageSize,
        keyword: keyword.trim() || undefined
      });

      setRoles(result.Items);
      setTotal(result.TotalCount);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [pageIndex, pageSize, keyword]);

  useEffect(() => {
    const timer = window.setTimeout(fetchRoles, 300);

    return () => window.clearTimeout(timer);
  }, [fetchRoles]);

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

      // 创建成功后返回第一页
      if (pageIndex !== 1) {
        setPageIndex(1);
      } else {
        await fetchRoles();
      }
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

      if (roles.length === 1 && pageIndex > 1) {
        setPageIndex((prev) => prev - 1);
      } else {
        await fetchRoles();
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

  const columns: TableColumnsType<IRoleItem> = [
    {
      title: "角色名称",
      dataIndex: "Name",
      key: "Name",
      width: 420,
      render: (value: string) => (
        <Space size={10}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "#e6f4ff",
              color: "#1677ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 15
            }}
          >
            <SafetyOutlined />
          </div>

          <Text strong>{value}</Text>

          {value.toLowerCase() === "admin" && (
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
              disabled={record.Name.toLowerCase() === "admin"}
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

      {/* 角色列表 */}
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
            角色列表
          </Title>

          <Button
            type="text"
            size="small"
            icon={<ReloadOutlined />}
            loading={loading}
            onClick={fetchRoles}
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
            <Col xs={24} sm={14} md={10} lg={8}>
              <Input
                allowClear
                prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
                placeholder="搜索角色名称"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPageIndex(1);
                }}
              />
            </Col>

            <Col xs={24} sm={10} md={14} lg={16}>
              <Space>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={fetchRoles}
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

      {/* 新建角色弹窗 */}
      <RoleFormModal
        open={createOpen}
        loading={submitting}
        onCancel={handleModalCancel}
        onSubmit={handleCreate}
      />
    </div>
  );
}
