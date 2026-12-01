import { useEffect } from "react";

import { Form, Input, Modal } from "antd";

// ----------------------------------------------------------------------

export interface CreateRoleForm {
  Name: string;
  Description?: string;
}

interface RoleFormModalProps {
  open: boolean;
  loading?: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateRoleForm) => Promise<void>;
}

// ----------------------------------------------------------------------

export default function RoleFormModal({
  open,
  loading = false,
  onCancel,
  onSubmit
}: RoleFormModalProps) {
  const [form] = Form.useForm<CreateRoleForm>();

  // ----------------------------------------------------------------------
  // 初始化表单
  // ----------------------------------------------------------------------

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);

  // ----------------------------------------------------------------------
  // 提交表单
  // ----------------------------------------------------------------------

  const handleSubmit = async () => {
    let values: CreateRoleForm;

    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    await onSubmit({
      Name: values.Name.trim(),
      Description: values.Description?.trim() || ""
    });
  };

  // ----------------------------------------------------------------------

  return (
    <Modal
      title="新建角色"
      open={open}
      onOk={handleSubmit}
      onCancel={onCancel}
      okText="创建"
      cancelText="取消"
      confirmLoading={loading}
      destroyOnHidden
      width={480}
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        style={{ marginTop: 20 }}
      >
        <Form.Item
          name="Name"
          label="角色名称"
          rules={[
            { required: true, message: "请输入角色名称" },
            { whitespace: true, message: "角色名称不能为空" },
            { max: 256, message: "角色名称不能超过256个字符" }
          ]}
        >
          <Input placeholder="请输入角色名称" maxLength={256} />
        </Form.Item>

        <Form.Item
          name="Description"
          label="角色描述"
          rules={[{ max: 300, message: "角色描述不能超过300个字符" }]}
        >
          <Input.TextArea
            placeholder="请输入角色描述"
            rows={4}
            maxLength={300}
            showCount
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
