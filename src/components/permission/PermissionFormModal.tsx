import { useEffect } from "react";

import { Form, Input, Modal, Switch } from "antd";

import type {
  IPermissionItem,
  CreatePermissionDto
} from "src/types/permission";

// ----------------------------------------------------------------------

interface PermissionFormValues {
  Code: string;
  Name: string;
  Module?: string;
  Description?: string;
  IsEnabled: boolean;
}

interface PermissionFormModalProps {
  open: boolean;
  loading?: boolean;
  permission?: IPermissionItem | null;
  onCancel: () => void;
  onSubmit: (values: CreatePermissionDto) => Promise<void>;
}

// ----------------------------------------------------------------------

export default function PermissionFormModal({
  open,
  loading = false,
  permission,
  onCancel,
  onSubmit
}: PermissionFormModalProps) {
  const [form] = Form.useForm<PermissionFormValues>();

  // 弹窗打开时初始化表单
  useEffect(() => {
    if (!open) return;

    form.resetFields();

    form.setFieldsValue({
      Code: permission?.Code ?? "",
      Name: permission?.Name ?? "",
      Module: permission?.Module ?? "",
      Description: permission?.Description ?? "",
      IsEnabled: permission?.IsEnabled ?? true
    });
  }, [open, permission, form]);

  // 提交表单
  const handleSubmit = async () => {
    let values: PermissionFormValues;

    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    const params: CreatePermissionDto = {
      Code: values.Code.trim(),
      Name: values.Name.trim(),
      Module: values.Module?.trim() || undefined,
      Description: values.Description?.trim() || undefined,
      IsEnabled: values.IsEnabled
    };

    await onSubmit(params);
  };

  return (
    <Modal
      title={permission ? "编辑权限" : "新建权限"}
      open={open}
      onOk={handleSubmit}
      onCancel={onCancel}
      okText={permission ? "保存" : "创建"}
      cancelText="取消"
      confirmLoading={loading}
      destroyOnHidden
      width={520}
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        style={{ marginTop: 20 }}
        initialValues={{
          IsEnabled: true
        }}
      >
        <Form.Item
          name="Code"
          label="权限编码"
          rules={[
            { required: true, message: "请输入权限编码" },
            { max: 100, message: "权限编码不能超过 100 个字符" }
          ]}
        >
          <Input placeholder="例如：user_create" disabled={!!permission} />
        </Form.Item>

        <Form.Item
          name="Name"
          label="权限名称"
          rules={[
            { required: true, message: "请输入权限名称" },
            { max: 100, message: "权限名称不能超过 100 个字符" }
          ]}
        >
          <Input placeholder="例如：用户-新增" />
        </Form.Item>

        <Form.Item
          name="Module"
          label="所属模块"
          rules={[{ max: 100, message: "所属模块不能超过 100 个字符" }]}
        >
          <Input placeholder="例如：基础设置" />
        </Form.Item>

        <Form.Item
          name="Description"
          label="权限描述"
          rules={[{ max: 300, message: "权限描述不能超过 300 个字符" }]}
        >
          <Input.TextArea
            rows={3}
            placeholder="请输入权限描述"
            showCount
            maxLength={300}
          />
        </Form.Item>

        <Form.Item name="IsEnabled" label="启用状态" valuePropName="checked">
          <Switch checkedChildren="启用" unCheckedChildren="禁用" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
