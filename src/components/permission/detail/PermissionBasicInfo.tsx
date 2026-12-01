import { useEffect } from "react";

import { Button, Card, Form, Input, Switch } from "antd";

import { SaveOutlined } from "@ant-design/icons";

import type {
  IPermissionItem,
  UpdatePermissionDto
} from "src/types/permission";

// ----------------------------------------------------------------------

export interface PermissionInfoForm {
  Code: string;
  Name: string;
  Module?: string;
  Description?: string;
  IsEnabled: boolean;
}

interface PermissionBasicInfoProps {
  permission: IPermissionItem;
  loading?: boolean;
  submitting?: boolean;

  onSave: (values: UpdatePermissionDto) => Promise<void>;
}

// ----------------------------------------------------------------------

export default function PermissionBasicInfo({
  permission,
  loading = false,
  submitting = false,
  onSave
}: PermissionBasicInfoProps) {
  const [form] = Form.useForm<PermissionInfoForm>();

  // 根据服务端数据初始化表单
  useEffect(() => {
    form.setFieldsValue({
      Code: permission.Code,
      Name: permission.Name,
      Module: permission.Module,
      Description: permission.Description,
      IsEnabled: permission.IsEnabled
    });
  }, [permission, form]);

  const handleSave = async () => {
    let values: PermissionInfoForm;

    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    const params: UpdatePermissionDto = {
      Code: values.Code.trim(),
      Name: values.Name.trim(),
      Module: values.Module?.trim() || undefined,
      Description: values.Description?.trim() || undefined,
      IsEnabled: values.IsEnabled
    };

    await onSave(params);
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
          name="Code"
          label="权限编码"
          rules={[
            {
              required: true,
              message: "请输入权限编码"
            },
            {
              whitespace: true,
              message: "权限编码不能为空"
            },
            {
              max: 100,
              message: "权限编码不能超过 100 个字符"
            }
          ]}
        >
          <Input placeholder="请输入权限编码" maxLength={100} disabled />
        </Form.Item>

        <Form.Item
          name="Name"
          label="权限名称"
          rules={[
            {
              required: true,
              message: "请输入权限名称"
            },
            {
              whitespace: true,
              message: "权限名称不能为空"
            },
            {
              max: 100,
              message: "权限名称不能超过 100 个字符"
            }
          ]}
        >
          <Input placeholder="请输入权限名称" maxLength={100} />
        </Form.Item>

        <Form.Item
          name="Module"
          label="所属模块"
          rules={[
            {
              max: 100,
              message: "所属模块不能超过 100 个字符"
            }
          ]}
        >
          <Input placeholder="例如：基础设置" maxLength={100} />
        </Form.Item>

        <Form.Item
          name="Description"
          label="权限描述"
          rules={[
            {
              max: 300,
              message: "权限描述不能超过 300 个字符"
            }
          ]}
        >
          <Input.TextArea
            placeholder="请输入权限描述"
            rows={4}
            maxLength={300}
            showCount
          />
        </Form.Item>

        <Form.Item name="IsEnabled" label="启用状态" valuePropName="checked">
          <Switch checkedChildren="启用" unCheckedChildren="禁用" />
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
