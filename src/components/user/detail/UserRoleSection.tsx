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

import type { TableProps } from "antd";

import {
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined
} from "@ant-design/icons";

import type { IUserRole } from "src/types/user";
import type { IRoleItem } from "src/types/role";

const { Text } = Typography;

interface UserRoleSectionProps {
  userRoles: IUserRole[];
  roles: IRoleItem[];

  loading?: boolean;
  submitting?: boolean;

  onAssign: (roleIds: string[]) => Promise<void>;
  onRemove: (roleId: string) => Promise<void>;
}

export default function UserRoleSection({
  userRoles,
  roles,
  loading = false,
  submitting = false,
  onAssign,
  onRemove
}: UserRoleSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [assigning, setAssigning] = useState(false);
  const [removingRoleId, setRemovingRoleId] = useState<string>();

  // 已分配角色 ID
  const assignedRoleIds = useMemo(
    () => new Set(userRoles.map((item) => item.Id)),
    [userRoles]
  );

  // 尚未分配的角色
  const availableRoles = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    return roles.filter((role) => {
      if (assignedRoleIds.has(role.Id)) {
        return false;
      }

      if (!search) {
        return true;
      }

      return (
        role.Name?.toLowerCase().includes(search) ||
        role.Description?.toLowerCase().includes(search)
      );
    });
  }, [roles, assignedRoleIds, keyword]);

  const openAssignModal = () => {
    setKeyword("");
    setSelectedRoleIds([]);
    setModalOpen(true);
  };

  const closeAssignModal = () => {
    if (assigning) return;

    setModalOpen(false);
    setKeyword("");
    setSelectedRoleIds([]);
  };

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
    } finally {
      setAssigning(false);
    }
  };

  const handleRemove = async (roleId: string) => {
    setRemovingRoleId(roleId);

    try {
      await onRemove(roleId);
    } finally {
      setRemovingRoleId(undefined);
    }
  };

  const columns: TableProps<IUserRole>["columns"] = [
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
          title="确认移除该角色？"
          description={`确定从当前用户移除角色“${record.Name}”吗？`}
          okText="确定"
          cancelText="取消"
          onConfirm={() => handleRemove(record.Id)}
        >
          <Button
            type="text"
            danger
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

  const availableColumns: TableProps<IRoleItem>["columns"] = [
    {
      title: "角色名称",
      dataIndex: "Name",
      key: "Name",
      width: 180
    },
    {
      title: "角色描述",
      dataIndex: "Description",
      key: "Description",
      render: (value: string | undefined) => value || "-"
    }
  ];

  const rowSelection: TableProps<IRoleItem>["rowSelection"] = {
    selectedRowKeys: selectedRoleIds,
    onChange: (selectedRowKeys) => {
      setSelectedRoleIds(selectedRowKeys.map(String));
    },
    getCheckboxProps: (record) => ({
      disabled: assignedRoleIds.has(record.Id)
    })
  };

  return (
    <>
      <Card
        variant="borderless"
        title="已分配角色"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openAssignModal}
            disabled={loading || submitting}
          >
            分配角色
          </Button>
        }
      >
        <Table<IUserRole>
          rowKey="Id"
          columns={columns}
          dataSource={userRoles}
          loading={loading}
          pagination={false}
          locale={{ emptyText: "暂未分配角色" }}
        />
      </Card>

      <Modal
        title="分配角色"
        open={modalOpen}
        onCancel={closeAssignModal}
        onOk={handleAssign}
        okText="确认分配"
        cancelText="取消"
        confirmLoading={assigning}
        destroyOnHidden
        width={700}
      >
        <Space direction="vertical" style={{ width: "100%" }} size="middle">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索角色名称或描述"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />

          <div>
            <Text type="secondary">已选择 {selectedRoleIds.length} 个角色</Text>
          </div>

          <Table<IRoleItem>
            rowKey="Id"
            columns={availableColumns}
            dataSource={availableRoles}
            rowSelection={rowSelection}
            pagination={{
              pageSize: 8,
              showSizeChanger: false
            }}
            size="middle"
            scroll={{ y: 360 }}
            locale={{ emptyText: "没有可分配的角色" }}
          />
        </Space>
      </Modal>
    </>
  );
}
