import { useEffect } from "react";

import { Button, Card, Form, Input, Space } from "antd";

import { SaveOutlined } from "@ant-design/icons";

// ----------------------------------------------------------------------

export interface UserInfoForm {
  UserName: string;
  DisplayName: string;
}

interface UserBasicInfoProps {
  userName: string;
  displayName: string;
  loading?: boolean;
  submitting?: boolean;

  onSave: (values: UserInfoForm) => Promise<void>;
}

// ----------------------------------------------------------------------

export default function UserBasicInfo({
  userName,
  displayName,
  loading = false,
  submitting = false,
  onSave
}: UserBasicInfoProps) {
  const [form] = Form.useForm<UserInfoForm>();

  // --------------------------------------------------------------------
  // 用户信息变化时同步表单
  // --------------------------------------------------------------------

  useEffect(() => {
    form.setFieldsValue({
      UserName: userName,
      DisplayName: displayName
    });
  }, [userName, displayName, form]);

  // --------------------------------------------------------------------
  // 保存用户信息
  // --------------------------------------------------------------------

  const handleSave = async () => {
    let values: UserInfoForm;

    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    await onSave({
      UserName: values.UserName.trim(),
      DisplayName: values.DisplayName.trim()
    });
  };

  // --------------------------------------------------------------------

  return (
    <Card variant="borderless" loading={loading}>
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        style={{
          maxWidth: 600
        }}
      >
        <Form.Item
          name="UserName"
          label="用户名"
          rules={[
            {
              required: true,
              message: "请输入用户名"
            },
            {
              whitespace: true,
              message: "用户名不能为空"
            }
          ]}
        >
          <Input placeholder="请输入用户名" maxLength={256} />
        </Form.Item>

        <Form.Item
          name="DisplayName"
          label="友好名称"
          rules={[
            {
              required: true,
              message: "请输入友好名称"
            },
            {
              whitespace: true,
              message: "友好名称不能为空"
            }
          ]}
        >
          <Input placeholder="请输入友好名称" maxLength={100} />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={submitting}
              disabled={loading}
              onClick={handleSave}
            >
              保存修改
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}
