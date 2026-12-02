import { useEffect } from "react";

import { Button, Card, Form, Input } from "antd";

import { SaveOutlined } from "@ant-design/icons";

export interface RoleInfoForm {
  Name: string;
  Description?: string;
}

interface RoleBasicInfoProps {
  name: string;
  description?: string;
  isSystemRole?: boolean;
  loading?: boolean;
  submitting?: boolean;
  onSave: (values: RoleInfoForm) => Promise<void>;
}

export default function RoleBasicInfo({
  name,
  description,
  isSystemRole = false,
  loading = false,
  submitting = false,
  onSave
}: RoleBasicInfoProps) {
  const [form] = Form.useForm<RoleInfoForm>();

  useEffect(() => {
    form.setFieldsValue({
      Name: name,
      Description: description || ""
    });
  }, [name, description, form]);

  const handleSave = async () => {
    let values: RoleInfoForm;

    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    await onSave({
      Name: values.Name.trim(),
      Description: values.Description?.trim() || ""
    });
  };

  return (
    <Card variant="borderless" loading={loading}>
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        style={{ maxWidth: 600 }}
      >
        <Form.Item
          name="Name"
          label="角色名称"
          rules={[
            {
              required: true,
              message: "请输入角色名称"
            },
            {
              whitespace: true,
              message: "角色名称不能为空"
            },
            {
              max: 256,
              message: "角色名称不能超过256个字符"
            }
          ]}
        >
          <Input
            placeholder="请输入角色名称"
            maxLength={256}
            disabled={isSystemRole}
          />
        </Form.Item>

        <Form.Item
          name="Description"
          label="角色描述"
          rules={[
            {
              max: 300,
              message: "角色描述不能超过300个字符"
            }
          ]}
        >
          <Input.TextArea
            placeholder="请输入角色描述"
            rows={4}
            maxLength={300}
            showCount
          />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={submitting}
            disabled={loading}
            onClick={handleSave}
          >
            保存修改
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
}
