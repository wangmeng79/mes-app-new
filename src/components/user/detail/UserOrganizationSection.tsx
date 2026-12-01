import { useMemo, useState } from "react";

import {
  Button,
  Card,
  Input,
  Modal,
  Popconfirm,
  Space,
  Table,
  Typography
} from "antd";

import type { TableProps } from "antd";

import {
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined
} from "@ant-design/icons";

import type { IUserOrganization } from "src/types/user";

import type { Organization } from "src/types/organization";

const { Text } = Typography;

interface UserOrganizationSectionProps {
  organizations: Organization[];
  userOrganizations: IUserOrganization[];

  loading?: boolean;
  submitting?: boolean;

  onSave: (organizationIds: number[]) => Promise<void>;
  onRemove: (organization: IUserOrganization) => Promise<void>;
}

export default function UserOrganizationSection({
  organizations,
  userOrganizations,
  loading = false,
  submitting = false,
  onSave,
  onRemove
}: UserOrganizationSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [selectedOrganizationIds, setSelectedOrganizationIds] = useState<
    number[]
  >([]);

  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState<number>();

  // // 当前用户已分配的组织 ID
  // const assignedOrganizationIds = useMemo(
  //   () => new Set(userOrganizations.map((item) => item.Id)),
  //   [userOrganizations]
  // );

  // 根据关键字过滤组织
  const availableOrganizations = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    return organizations.filter((item) => {
      if (!search) {
        return true;
      }

      return (
        item.OrgCode?.toLowerCase().includes(search) ||
        item.OrgName?.toLowerCase().includes(search)
      );
    });
  }, [organizations, keyword]);

  const openModal = () => {
    setKeyword("");

    setSelectedOrganizationIds(userOrganizations.map((item) => item.Id));

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setKeyword("");
    setSelectedOrganizationIds([]);
  };

  // 保存全部组织分配关系
  const handleSave = async () => {
    setSaving(true);

    try {
      await onSave(selectedOrganizationIds);

      setModalOpen(false);
      setKeyword("");
      setSelectedOrganizationIds([]);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (record: IUserOrganization) => {
    setRemovingId(record.Id);

    try {
      await onRemove(record);
    } finally {
      setRemovingId(undefined);
    }
  };

  const columns: TableProps<IUserOrganization>["columns"] = [
    {
      title: "组织编码",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 180
    },
    {
      title: "组织名称",
      dataIndex: "OrgName",
      key: "OrgName"
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      align: "center",
      render: (_, record) => (
        <Popconfirm
          title="确认移除该组织？"
          description={`确定移除组织“${record.OrgName}”吗？`}
          okText="确定"
          cancelText="取消"
          onConfirm={() => handleRemove(record)}
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            loading={removingId === record.Id}
            disabled={submitting || removingId !== undefined}
          >
            删除
          </Button>
        </Popconfirm>
      )
    }
  ];

  const availableColumns: TableProps<Organization>["columns"] = [
    {
      title: "组织编码",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 180
    },
    {
      title: "组织名称",
      dataIndex: "OrgName",
      key: "OrgName"
    }
  ];

  const rowSelection: TableProps<Organization>["rowSelection"] = {
    selectedRowKeys: selectedOrganizationIds,
    onChange: (selectedRowKeys) => {
      setSelectedOrganizationIds(selectedRowKeys.map(Number));
    }
  };

  return (
    <>
      <Card
        variant="borderless"
        title="已分配组织"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openModal}
            disabled={loading || submitting}
          >
            维护组织
          </Button>
        }
      >
        <Table<IUserOrganization>
          rowKey="Id"
          columns={columns}
          dataSource={userOrganizations}
          loading={loading}
          pagination={false}
          locale={{ emptyText: "暂未分配组织" }}
        />
      </Card>

      <Modal
        title="维护用户组织"
        open={modalOpen}
        onCancel={closeModal}
        onOk={handleSave}
        okText="保存"
        cancelText="取消"
        confirmLoading={saving}
        destroyOnHidden
        width={700}
      >
        <Space direction="vertical" style={{ width: "100%" }} size="middle">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索组织编码或组织名称"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />

          <Text type="secondary">
            已选择 {selectedOrganizationIds.length} 个组织
          </Text>

          <Table<Organization>
            rowKey="Id"
            columns={availableColumns}
            dataSource={availableOrganizations}
            rowSelection={rowSelection}
            pagination={{
              pageSize: 8,
              showSizeChanger: false
            }}
            size="middle"
            scroll={{ y: 360 }}
            locale={{ emptyText: "暂无组织数据" }}
          />
        </Space>
      </Modal>
    </>
  );
}
