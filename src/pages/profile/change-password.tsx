import { useState } from "react";

import { Button, Card, Form, Input, Space, Typography, message } from "antd";

import {
  ArrowLeftOutlined,
  LockOutlined,
  SafetyCertificateOutlined
} from "@ant-design/icons";

import { useNavigate } from "react-router-dom";
import { changePassword } from "src/api/auth";
import { getErrorMessage } from "src/lib/error";

const { Title, Text } = Typography;

interface ChangePasswordForm {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ChangePasswordPage() {
  const navigate = useNavigate();

  const [form] = Form.useForm<ChangePasswordForm>();

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: ChangePasswordForm) => {
    setLoading(true);

    try {
      await changePassword({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword
      });

      message.success("密码修改成功");

      form.resetFields();
    } catch (error) {
      message.error(
        getErrorMessage(error, "密码修改失败，请检查原密码是否正确")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <Space direction="vertical" size={20} style={{ width: "100%" }}>
        {/* 页面标题 */}
        <div>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
            style={{ paddingLeft: 0, marginBottom: 8 }}
          >
            返回
          </Button>

          <Title level={4} style={{ margin: 0 }}>
            修改密码
          </Title>

          <Text type="secondary">修改当前账户的登录密码，确保账户安全。</Text>
        </div>

        {/* 修改密码 */}
        <Card>
          <Space align="center" size={12} style={{ marginBottom: 24 }}>
            <SafetyCertificateOutlined
              style={{ fontSize: 24, color: "#1677ff" }}
            />

            <div>
              <Text strong>账户密码</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>
                请设置一个安全性较高的新密码
              </Text>
            </div>
          </Space>

          <Form<ChangePasswordForm>
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            requiredMark={false}
            autoComplete="off"
          >
            <Form.Item
              label="原密码"
              name="oldPassword"
              rules={[
                {
                  required: true,
                  message: "请输入原密码"
                }
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="请输入当前登录密码"
                size="large"
                autoComplete="current-password"
                disabled={loading}
              />
            </Form.Item>

            <Form.Item
              label="新密码"
              name="newPassword"
              dependencies={["oldPassword"]}
              rules={[
                {
                  required: true,
                  message: "请输入新密码"
                },
                {
                  min: 8,
                  max: 100,
                  message: "密码长度必须在 8-100 位之间"
                },
                {
                  validator: (_, value) => {
                    if (!value || value !== form.getFieldValue("oldPassword")) {
                      return Promise.resolve();
                    }

                    return Promise.reject(new Error("新密码不能与原密码相同"));
                  }
                }
              ]}
              hasFeedback
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="请输入新密码，至少 8 位"
                size="large"
                autoComplete="new-password"
                disabled={loading}
              />
            </Form.Item>

            <Form.Item
              label="确认新密码"
              name="confirmPassword"
              dependencies={["newPassword"]}
              rules={[
                {
                  required: true,
                  message: "请再次输入新密码"
                },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("newPassword") === value) {
                      return Promise.resolve();
                    }

                    return Promise.reject(new Error("两次输入的新密码不一致"));
                  }
                })
              ]}
              hasFeedback
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="请再次输入新密码"
                size="large"
                autoComplete="new-password"
                disabled={loading}
              />
            </Form.Item>

            <Form.Item style={{ marginTop: 32, marginBottom: 0 }}>
              <Space>
                <Button type="primary" htmlType="submit" loading={loading}>
                  确认修改
                </Button>

                <Button onClick={() => form.resetFields()} disabled={loading}>
                  重置
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      </Space>
    </div>
  );
}
