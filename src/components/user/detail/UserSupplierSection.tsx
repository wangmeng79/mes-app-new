import { useState } from "react";

import {
  Button,
  Card,
  Form,
  Input,
  Modal,
  Popconfirm,
  Table
} from "antd";

import type { TableProps } from "antd";

import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";

import type { IUserSupplier } from "src/types/user";

export interface SupplierForm {
  OrgCode: string;
  SupplierCode: string;
}

interface UserSupplierSectionProps {
  userSuppliers: IUserSupplier[];

  loading?: boolean;
  submitting?: boolean;

  onAdd: (values: SupplierForm) => Promise<void>;
  onRemove: (supplier: IUserSupplier) => Promise<void>;
}

export default function UserSupplierSection({
  userSuppliers,
  loading = false,
  submitting = false,
  onAdd,
  onRemove
}: UserSupplierSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm<SupplierForm>();

  const [adding, setAdding] = useState(false);
  const [removingKey, setRemovingKey] = useState<string>();

  const openModal = () => {
    form.resetFields();
    setModalOpen(true);
  };

  const closeModal = () => {
    if (adding) return;

    setModalOpen(false);
    form.resetFields();
  };

  const handleAdd = async () => {
    let values: SupplierForm;

    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    setAdding(true);

    try {
      await onAdd({
        OrgCode: values.OrgCode.trim(),
        SupplierCode: values.SupplierCode.trim()
      });

      setModalOpen(false);
      form.resetFields();
    } finally {
      setAdding(false);
    }
  };

  const getSupplierKey = (supplier: IUserSupplier) =>
    `${supplier.OrgCode}_${supplier.SupplierCode}`;

  const handleRemove = async (supplier: IUserSupplier) => {
    const key = getSupplierKey(supplier);

    setRemovingKey(key);

    try {
      await onRemove(supplier);
    } finally {
      setRemovingKey(undefined);
    }
  };

  const columns: TableProps<IUserSupplier>["columns"] = [
    {
      title: "组织编码",
      dataIndex: "OrgCode",
      key: "OrgCode",
      width: 180
    },
    {
      title: "供应商编码",
      dataIndex: "SupplierCode",
      key: "SupplierCode"
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      align: "center",
      render: (_, record) => (
        <Popconfirm
          title="确认移除该供应商？"
          description={`确定移除供应商“${record.SupplierCode}”吗？`}
          okText="确定"
          cancelText="取消"
          onConfirm={() => handleRemove(record)}
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            loading={removingKey === getSupplierKey(record)}
            disabled={submitting || removingKey !== undefined}
          >
            删除
          </Button>
        </Popconfirm>
      )
    }
  ];

  return (
    <>
      <Card
        variant="borderless"
        title="已分配供应商"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openModal}
            disabled={loading || submitting}
          >
            添加供应商
          </Button>
        }
      >
        <Table<IUserSupplier>
          rowKey={(record) => getSupplierKey(record)}
          columns={columns}
          dataSource={userSuppliers}
          loading={loading}
          pagination={false}
          locale={{ emptyText: "暂未分配供应商" }}
        />
      </Card>

      <Modal
        title="添加供应商"
        open={modalOpen}
        onCancel={closeModal}
        onOk={handleAdd}
        okText="确认添加"
        cancelText="取消"
        confirmLoading={adding}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" requiredMark={false}>
          <Form.Item
            name="OrgCode"
            label="组织编码"
            rules={[
              { required: true, message: "请输入组织编码" },
              { whitespace: true, message: "组织编码不能为空" }
            ]}
          >
            <Input placeholder="请输入组织编码" maxLength={50} />
          </Form.Item>

          <Form.Item
            name="SupplierCode"
            label="供应商编码"
            rules={[
              { required: true, message: "请输入供应商编码" },
              { whitespace: true, message: "供应商编码不能为空" }
            ]}
          >
            <Input placeholder="请输入供应商编码" maxLength={50} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
