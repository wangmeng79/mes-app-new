import { useEffect } from "react";
import { Form, Input, Modal } from "antd";

export interface CreateUserForm {
  UserName: string;
  DisplayName: string;
  Password: string;
}

interface CreateUserModalProps {
  open: boolean;
  loading?: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateUserForm) => Promise<void>;
}

export default function CreateUserModal({
  open,
  loading = false,
  onCancel,
  onSubmit
}: CreateUserModalProps) {
  const [form] = Form.useForm<CreateUserForm>();

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);

  const handleSubmit = async () => {
    let values: CreateUserForm;

    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    await onSubmit({
      UserName: values.UserName.trim(),
      DisplayName: values.DisplayName.trim(),
      Password: values.Password
    });
  };

  return (
    <Modal
      title="新建用户"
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
          name="UserName"
          label="用户名"
          rules={[
            { required: true, message: "请输入用户名" },
            { whitespace: true, message: "用户名不能为空" }
          ]}
        >
          <Input placeholder="请输入用户名" maxLength={256} />
        </Form.Item>

        <Form.Item
          name="DisplayName"
          label="友好名称"
          rules={[
            { required: true, message: "请输入友好名称" },
            { whitespace: true, message: "友好名称不能为空" }
          ]}
        >
          <Input placeholder="请输入友好名称" maxLength={256} />
        </Form.Item>

        <Form.Item
          name="Password"
          label="初始密码"
          rules={[
            { required: true, message: "请输入初始密码" },
            { min: 6, message: "密码至少 6 位" }
          ]}
        >
          <Input.Password placeholder="请输入初始密码" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
