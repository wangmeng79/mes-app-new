import { useMemo, useState } from "react";

import {
  Button,
  Card,
  Input,
  Modal,
  Popconfirm,
  Space,
  Table,
  Typography,
  message
} from "antd";

import type { TableColumnsType, TableProps } from "antd";

import {
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
  TeamOutlined
} from "@ant-design/icons";

import type { IPermissionRole } from "src/types/permission";

import type { IRoleItem } from "src/types/role";

const { Title, Text } = Typography;

// ----------------------------------------------------------------------

interface PermissionRoleSectionProps {
  roles: IRoleItem[];
  permissionRoles: IPermissionRole[];

  loading?: boolean;
  submitting?: boolean;

  onAssign: (roleIds: string[]) => Promise<void>;
  onRemove: (roleId: string) => Promise<void>;
}

// ----------------------------------------------------------------------

export default function PermissionRoleSection({
  roles,
  permissionRoles,
  loading = false,
  submitting = false,
  onAssign,
  onRemove
}: PermissionRoleSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const [keyword, setKeyword] = useState("");

  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);

  const [assigning, setAssigning] = useState(false);

  const [removingRoleId, setRemovingRoleId] = useState<string>();

  // ------------------------------------------------------------
  // 已分配角色 ID
  // ------------------------------------------------------------

  const assignedRoleIds = useMemo(
    () => new Set(permissionRoles.map((role) => role.Id)),
    [permissionRoles]
  );

  // ------------------------------------------------------------
  // 当前权限尚未分配的角色
  // ------------------------------------------------------------

  const availableRoles = useMemo(() => {
    return roles.filter((role) => !assignedRoleIds.has(role.Id));
  }, [roles, assignedRoleIds]);

  // ------------------------------------------------------------
  // 搜索角色
  // ------------------------------------------------------------

  const filteredAvailableRoles = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    if (!search) {
      return availableRoles;
    }

    return availableRoles.filter((role) => {
      return (
        role.Name?.toLowerCase().includes(search) ||
        role.Description?.toLowerCase().includes(search)
      );
    });
  }, [availableRoles, keyword]);

  // ------------------------------------------------------------
  // 打开分配角色弹窗
  // ------------------------------------------------------------

  const handleOpenModal = () => {
    setKeyword("");
    setSelectedRoleIds([]);
    setModalOpen(true);
  };

  // ------------------------------------------------------------
  // 关闭弹窗
  // ------------------------------------------------------------

  const handleCloseModal = () => {
    if (assigning) return;

    setModalOpen(false);
    setKeyword("");
    setSelectedRoleIds([]);
  };

  // ------------------------------------------------------------
  // 确认分配角色
  // ------------------------------------------------------------

  const handleAssign = async () => {
    if (selectedRoleIds.length === 0) {
      message.warning("请选择需要分配的角色");
      return;
    }

    setAssigning(true);

    try {
      await onAssign(selectedRoleIds);

      setModalOpen(false);
      setKeyword("");
      setSelectedRoleIds([]);
    } catch {
      // 保留弹窗和当前选择，允许用户重试
    } finally {
      setAssigning(false);
    }
  };

  // ------------------------------------------------------------
  // 移除角色
  // ------------------------------------------------------------

  const handleRemove = async (roleId: string) => {
    setRemovingRoleId(roleId);

    try {
      await onRemove(roleId);
    } catch {
      // 错误由父组件统一提示
    } finally {
      setRemovingRoleId(undefined);
    }
  };

  // ------------------------------------------------------------
  // 已分配角色表格列
  // ------------------------------------------------------------

  const columns: TableColumnsType<IPermissionRole> = [
    {
      title: "角色名称",
      dataIndex: "Name",
      key: "Name",
      width: 200
    },
    {
      title: "角色描述",
      dataIndex: "Description",
      key: "Description",
      render: (value: string | undefined) => value || "-"
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      align: "center",
      render: (_, record) => (
        <Popconfirm
          title="移除角色"
          description={`确定移除角色「${record.Name}」吗？`}
          onConfirm={() => handleRemove(record.Id)}
          okText="确定"
          cancelText="取消"
          disabled={submitting || !!removingRoleId}
        >
          <Button
            type="text"
            danger
            size="small"
            icon={<DeleteOutlined />}
            loading={removingRoleId === record.Id}
            disabled={submitting || !!removingRoleId}
          >
            删除
          </Button>
        </Popconfirm>
      )
    }
  ];

  // ------------------------------------------------------------
  // 可分配角色表格列
  // ------------------------------------------------------------

  const availableRoleColumns: TableColumnsType<IRoleItem> = [
    {
      title: "角色名称",
      dataIndex: "Name",
      key: "Name",
      width: 200
    },
    {
      title: "角色描述",
      dataIndex: "Description",
      key: "Description",
      render: (value: string | undefined) => value || "-"
    }
  ];

  // ------------------------------------------------------------
  // 角色选择
  // ------------------------------------------------------------

  const rowSelection: TableProps<IRoleItem>["rowSelection"] = {
    selectedRowKeys: selectedRoleIds,

    onChange: (selectedRowKeys) => {
      setSelectedRoleIds(selectedRowKeys.map(String));
    },

    getCheckboxProps: () => ({
      disabled: assigning
    })
  };

  // ------------------------------------------------------------
  // 页面
  // ------------------------------------------------------------

  return (
    <>
      <Card variant="borderless">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16
          }}
        >
          <div>
            <Title level={5} style={{ margin: 0 }}>
              已分配角色
            </Title>

            <Text type="secondary">管理拥有当前权限的系统角色</Text>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenModal}
            disabled={loading || submitting}
          >
            分配角色
          </Button>
        </div>

        <Table<IPermissionRole>
          rowKey="Id"
          size="middle"
          loading={loading}
          dataSource={permissionRoles}
          columns={columns}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`
          }}
          locale={{
            emptyText: "当前权限尚未分配角色"
          }}
        />
      </Card>

      <Modal
        title={
          <Space>
            <TeamOutlined />
            分配角色
          </Space>
        }
        open={modalOpen}
        onCancel={handleCloseModal}
        onOk={handleAssign}
        confirmLoading={assigning}
        okButtonProps={{
          disabled: selectedRoleIds.length === 0
        }}
        okText="确定分配"
        cancelText="取消"
        destroyOnHidden
        maskClosable={!assigning}
        closable={!assigning}
        width={760}
      >
        <div style={{ marginBottom: 16 }}>
          <Text type="secondary">
            请选择需要拥有当前权限的角色，已分配的角色不会重复显示。
          </Text>
        </div>

        <Input
          placeholder="搜索角色名称或描述"
          prefix={<SearchOutlined />}
          allowClear
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          style={{ marginBottom: 16 }}
        />

        <Table<IRoleItem>
          rowKey="Id"
          size="small"
          loading={loading}
          dataSource={filteredAvailableRoles}
          columns={availableRoleColumns}
          rowSelection={rowSelection}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`
          }}
          scroll={{ y: 360 }}
          locale={{
            emptyText: keyword ? "没有找到匹配的角色" : "暂无可分配的角色"
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 16
          }}
        >
          <Text type="secondary">共 {availableRoles.length} 个可分配角色</Text>

          <Text type="secondary">已选择 {selectedRoleIds.length} 个角色</Text>
        </div>
      </Modal>
    </>
  );
}
