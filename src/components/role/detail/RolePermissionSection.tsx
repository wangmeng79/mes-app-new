import { useMemo, useState } from "react";

import {
  Button,
  Card,
  Input,
  Modal,
  Popconfirm,
  Space,
  Table,
  Tag,
  Typography,
  message
} from "antd";

import type { TableColumnsType, TableProps } from "antd";

import {
  AppstoreOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined
} from "@ant-design/icons";

import type { IRolePermission } from "src/types/role";

import type { IPermissionItem } from "src/types/permission";

const { Title, Text } = Typography;

interface RolePermissionSectionProps {
  permissions: IPermissionItem[];
  rolePermissions: IRolePermission[];

  loading?: boolean;
  submitting?: boolean;

  onAssign: (permissionIds: number[]) => Promise<void>;
  onRemove: (permissionId: number) => Promise<void>;
}

export default function RolePermissionSection({
  permissions,
  rolePermissions,
  loading = false,
  submitting = false,
  onAssign,
  onRemove
}: RolePermissionSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<number[]>(
    []
  );
  const [assigning, setAssigning] = useState(false);
  const [removingId, setRemovingId] = useState<number>();

  // 已分配权限 ID
  const assignedPermissionIds = useMemo(
    () => new Set(rolePermissions.map((item) => item.Id)),
    [rolePermissions]
  );

  // 尚未分配的权限
  const availablePermissions = useMemo(
    () => permissions.filter((item) => !assignedPermissionIds.has(item.Id)),
    [permissions, assignedPermissionIds]
  );

  // 搜索权限
  const filteredPermissions = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    if (!search) {
      return availablePermissions;
    }

    return availablePermissions.filter((item) =>
      [item.Name, item.Code, item.Module, item.Description].some((value) =>
        value?.toLowerCase().includes(search)
      )
    );
  }, [availablePermissions, keyword]);

  const openModal = () => {
    setKeyword("");
    setSelectedPermissionIds([]);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (assigning) return;

    setModalOpen(false);
    setKeyword("");
    setSelectedPermissionIds([]);
  };

  const handleAssign = async () => {
    if (selectedPermissionIds.length === 0) {
      message.warning("请选择需要分配的权限");
      return;
    }

    setAssigning(true);

    try {
      await onAssign(selectedPermissionIds);

      setModalOpen(false);
      setKeyword("");
      setSelectedPermissionIds([]);
    } catch {
      // 保存失败时保留弹窗和已选权限
    } finally {
      setAssigning(false);
    }
  };

  const handleRemove = async (permissionId: number) => {
    setRemovingId(permissionId);

    try {
      await onRemove(permissionId);
    } finally {
      setRemovingId(undefined);
    }
  };

  // 已分配权限列
  const assignedColumns: TableColumnsType<IRolePermission> = [
    {
      title: "权限名称",
      dataIndex: "Name",
      key: "Name",
      width: 180
    },
    {
      title: "权限编码",
      dataIndex: "Code",
      key: "Code",
      width: 220,
      render: (value: string) => (
        <Text code copyable>
          {value}
        </Text>
      )
    },
    {
      title: "所属模块",
      dataIndex: "Module",
      key: "Module",
      width: 150,
      render: (value: string | undefined) =>
        value ? <Tag color="blue">{value}</Tag> : "-"
    },
    {
      title: "权限描述",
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
          title="移除权限"
          description={`确定移除权限「${record.Name}」吗？`}
          onConfirm={() => handleRemove(record.Id)}
          okText="确定"
          cancelText="取消"
          disabled={submitting || removingId !== undefined}
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            size="small"
            loading={removingId === record.Id}
            disabled={submitting || removingId !== undefined}
          >
            删除
          </Button>
        </Popconfirm>
      )
    }
  ];

  // 可分配权限列
  const availableColumns: TableColumnsType<IPermissionItem> = [
    {
      title: "权限名称",
      dataIndex: "Name",
      key: "Name",
      width: 160
    },
    {
      title: "权限编码",
      dataIndex: "Code",
      key: "Code",
      width: 200,
      render: (value: string) => <Text code>{value}</Text>
    },
    {
      title: "所属模块",
      dataIndex: "Module",
      key: "Module",
      width: 130,
      render: (value: string | undefined) =>
        value ? <Tag color="blue">{value}</Tag> : "-"
    },
    {
      title: "权限描述",
      dataIndex: "Description",
      key: "Description",
      render: (value: string | undefined) => value || "-"
    }
  ];

  const rowSelection: TableProps<IPermissionItem>["rowSelection"] = {
    selectedRowKeys: selectedPermissionIds,
    onChange: (selectedRowKeys) => {
      setSelectedPermissionIds(selectedRowKeys.map(Number));
    },
    getCheckboxProps: () => ({
      disabled: assigning
    })
  };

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
              已分配权限
            </Title>

            <Text type="secondary">管理当前角色拥有的系统权限</Text>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openModal}
            disabled={loading || submitting}
          >
            分配权限
          </Button>
        </div>

        <Table<IRolePermission>
          rowKey="Id"
          size="middle"
          loading={loading}
          dataSource={rolePermissions}
          columns={assignedColumns}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`
          }}
          scroll={{ x: 900 }}
          locale={{
            emptyText: "当前角色尚未分配权限"
          }}
        />
      </Card>

      <Modal
        title={
          <Space>
            <AppstoreOutlined />
            分配权限
          </Space>
        }
        open={modalOpen}
        onCancel={closeModal}
        onOk={handleAssign}
        confirmLoading={assigning}
        okButtonProps={{
          disabled: selectedPermissionIds.length === 0
        }}
        okText="确定分配"
        cancelText="取消"
        destroyOnHidden
        maskClosable={!assigning}
        closable={!assigning}
        width={900}
      >
        <div style={{ marginBottom: 16 }}>
          <Text type="secondary">
            请选择需要分配给当前角色的权限，已分配的权限不会重复显示。
          </Text>
        </div>

        <Input
          placeholder="搜索权限名称、编码、模块或描述"
          prefix={<SearchOutlined />}
          allowClear
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          style={{ marginBottom: 16 }}
        />

        <Table<IPermissionItem>
          rowKey="Id"
          size="small"
          loading={loading}
          dataSource={filteredPermissions}
          columns={availableColumns}
          rowSelection={rowSelection}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`
          }}
          scroll={{ x: 750, y: 360 }}
          locale={{
            emptyText: keyword ? "没有找到匹配的权限" : "暂无可分配的权限"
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
          <Text type="secondary">
            共 {availablePermissions.length} 个可分配权限
          </Text>

          <Text type="secondary">
            已选择 {selectedPermissionIds.length} 个权限
          </Text>
        </div>
      </Modal>
    </>
  );
}
