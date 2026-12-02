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
  IdcardOutlined,
  PlusOutlined,
  SearchOutlined
} from "@ant-design/icons";

import type { IRoleUser } from "src/types/role";

import type { IUserItem } from "src/types/user";

const { Title, Text } = Typography;

interface RoleUserSectionProps {
  users: IUserItem[];
  roleUsers: IRoleUser[];

  loading?: boolean;
  submitting?: boolean;

  onAssign: (userIds: string[]) => Promise<void>;
  onRemove: (userId: string) => Promise<void>;
}

export default function RoleUserSection({
  users,
  roleUsers,
  loading = false,
  submitting = false,
  onAssign,
  onRemove
}: RoleUserSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [assigning, setAssigning] = useState(false);
  const [removingUserId, setRemovingUserId] = useState<string>();

  // 已分配用户 ID
  const assignedUserIds = useMemo(
    () => new Set(roleUsers.map((item) => item.Id)),
    [roleUsers]
  );

  // 尚未分配的用户
  const availableUsers = useMemo(
    () => users.filter((item) => !assignedUserIds.has(item.Id)),
    [users, assignedUserIds]
  );

  // 搜索用户
  const filteredUsers = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    if (!search) {
      return availableUsers;
    }

    return availableUsers.filter((item) =>
      [item.UserName, item.DisplayName].some((value) =>
        value?.toLowerCase().includes(search)
      )
    );
  }, [availableUsers, keyword]);

  const openModal = () => {
    setKeyword("");
    setSelectedUserIds([]);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (assigning) return;

    setModalOpen(false);
    setKeyword("");
    setSelectedUserIds([]);
  };

  const handleAssign = async () => {
    if (selectedUserIds.length === 0) {
      message.warning("请选择需要分配的用户");
      return;
    }

    setAssigning(true);

    try {
      await onAssign(selectedUserIds);

      setModalOpen(false);
      setKeyword("");
      setSelectedUserIds([]);
    } catch {
      // 保存失败时保留弹窗和已选用户
    } finally {
      setAssigning(false);
    }
  };

  const handleRemove = async (userId: string) => {
    setRemovingUserId(userId);

    try {
      await onRemove(userId);
    } finally {
      setRemovingUserId(undefined);
    }
  };

  // 已分配用户列
  const assignedColumns: TableColumnsType<IRoleUser> = [
    {
      title: "用户名",
      dataIndex: "UserName",
      key: "UserName",
      width: 200
    },
    {
      title: "显示名称",
      dataIndex: "DisplayName",
      key: "DisplayName",
      width: 200,
      render: (value: string | undefined) => value || "-"
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      align: "center",
      render: (_, record) => (
        <Popconfirm
          title="移除用户"
          description={`确定将用户「${record.DisplayName || record.UserName}」从当前角色移除吗？`}
          onConfirm={() => handleRemove(record.Id)}
          okText="确定"
          cancelText="取消"
          disabled={submitting || removingUserId !== undefined}
        >
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            size="small"
            loading={removingUserId === record.Id}
            disabled={submitting || removingUserId !== undefined}
          >
            删除
          </Button>
        </Popconfirm>
      )
    }
  ];

  // 可分配用户列
  const availableColumns: TableColumnsType<IUserItem> = [
    {
      title: "用户名",
      dataIndex: "UserName",
      key: "UserName",
      width: 200
    },
    {
      title: "显示名称",
      dataIndex: "DisplayName",
      key: "DisplayName",
      render: (value: string | undefined) => value || "-"
    }
  ];

  const rowSelection: TableProps<IUserItem>["rowSelection"] = {
    selectedRowKeys: selectedUserIds,
    onChange: (selectedRowKeys) => {
      setSelectedUserIds(selectedRowKeys.map(String));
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
              已分配用户
            </Title>

            <Text type="secondary">管理当前角色关联的系统用户</Text>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openModal}
            disabled={loading || submitting}
          >
            分配用户
          </Button>
        </div>

        <Table<IRoleUser>
          rowKey="Id"
          size="middle"
          loading={loading}
          dataSource={roleUsers}
          columns={assignedColumns}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`
          }}
          scroll={{ x: 600 }}
          locale={{
            emptyText: "当前角色尚未分配用户"
          }}
        />
      </Card>

      <Modal
        title={
          <Space>
            <IdcardOutlined />
            分配用户
          </Space>
        }
        open={modalOpen}
        onCancel={closeModal}
        onOk={handleAssign}
        confirmLoading={assigning}
        okButtonProps={{
          disabled: selectedUserIds.length === 0
        }}
        okText="确定分配"
        cancelText="取消"
        destroyOnHidden
        maskClosable={!assigning}
        closable={!assigning}
        width={750}
      >
        <div style={{ marginBottom: 16 }}>
          <Text type="secondary">
            请选择需要分配给当前角色的用户，已分配的用户不会重复显示。
          </Text>
        </div>

        <Input
          placeholder="搜索用户名或显示名称"
          prefix={<SearchOutlined />}
          allowClear
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          style={{ marginBottom: 16 }}
        />

        <Table<IUserItem>
          rowKey="Id"
          size="small"
          loading={loading}
          dataSource={filteredUsers}
          columns={availableColumns}
          rowSelection={rowSelection}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`
          }}
          scroll={{ x: 500, y: 360 }}
          locale={{
            emptyText: keyword ? "没有找到匹配的用户" : "暂无可分配的用户"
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
          <Text type="secondary">共 {availableUsers.length} 个可分配用户</Text>

          <Text type="secondary">已选择 {selectedUserIds.length} 个用户</Text>
        </div>
      </Modal>
    </>
  );
}
