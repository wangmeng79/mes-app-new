import { useState } from "react";
import { Button, Card, Form, Input, Typography, message } from "antd";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { signIn } from "src/api/auth";

const { Title } = Typography;

interface SignInForm {
  userName: string;
  password: string;
}

export default function SignInPage() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: SignInForm) => {
    try {
      setLoading(true);

      await signIn({
        userName: values.userName,
        password: values.password
      });

      // 登录成功后由 AuthContext 更新认证状态
      window.location.href = "/";
    } catch (error) {
      message.error("用户名或密码错误");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f7fa",
        padding: 24
      }}
    >
      <Card
        style={{
          width: "100%",
          maxWidth: 400,
          borderRadius: 12,
          boxShadow: "0 4px 24px rgba(0,0,0,0.06)"
        }}
        styles={{
          body: {
            padding: "40px 36px"
          }
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Title level={3} style={{ marginBottom: 8 }}>
            欢迎登录
          </Title>
        </div>

        <Form<SignInForm>
          layout="vertical"
          requiredMark={false}
          initialValues={{ remember: true }}
          onFinish={handleSubmit}
          size="large"
        >
          <Form.Item
            label="用户名"
            name="userName"
            rules={[{ required: true, message: "请输入用户名" }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="请输入用户名"
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            label="密码"
            name="password"
            rules={[{ required: true, message: "请输入密码" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="请输入密码"
              autoComplete="current-password"
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 16 }}>
            <Button type="primary" htmlType="submit" block loading={loading}>
              登 录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
