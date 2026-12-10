import { useEffect } from "react";
import { Form, Input, Modal, Typography } from "antd";

import type { IUserItem } from "src/types/user";

const { Text } = Typography;

export interface ResetPasswordForm {
  NewPassword: string;
  ConfirmPassword: string;
}

interface ResetPasswordModalProps {
  open: boolean;
  loading?: boolean;
  user: IUserItem | null;
  onCancel: () => void;
  onSubmit: (values: ResetPasswordForm) => Promise<void>;
}

export default function ResetPasswordModal({
  open,
  loading = false,
  user,
  onCancel,
  onSubmit
}: ResetPasswordModalProps) {
  const [form] = Form.useForm<ResetPasswordForm>();

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);

  const handleSubmit = async () => {
    let values: ResetPasswordForm;

    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    await onSubmit({
      NewPassword: values.NewPassword,
      ConfirmPassword: values.ConfirmPassword
    });
  };

  return (
    <Modal
      title="重置用户密码"
      open={open}
      onOk={handleSubmit}
      onCancel={onCancel}
      okText="确认重置"
      cancelText="取消"
      confirmLoading={loading}
      destroyOnHidden
      width={480}
    >
      {user && (
        <div style={{ marginBottom: 24 }}>
          <Text type="secondary">当前用户：</Text>
          <Text strong>{user.UserName}</Text>
          <Text type="secondary">（{user.DisplayName}）</Text>
        </div>
      )}

      <Form form={form} layout="vertical" requiredMark={false}>
        <Form.Item
          name="NewPassword"
          label="新密码"
          rules={[
            { required: true, message: "请输入新密码" },
            { min: 6, message: "密码至少 6 位" }
          ]}
        >
          <Input.Password placeholder="请输入新密码" />
        </Form.Item>

        <Form.Item
          name="ConfirmPassword"
          label="确认密码"
          dependencies={["NewPassword"]}
          rules={[
            { required: true, message: "请再次输入新密码" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("NewPassword") === value) {
                  return Promise.resolve();
                }

                return Promise.reject(new Error("两次输入的密码不一致"));
              }
            })
          ]}
        >
          <Input.Password placeholder="请再次输入新密码" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
