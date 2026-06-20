"use client";

import { Form, Input, Button, Card, Typography, Alert } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useLogin } from "@/features/auth/hooks";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";
import { validateWithZod } from "@/lib/client/zodForm";

const { Title, Text } = Typography;

export default function LoginPage() {
  const [form] = Form.useForm<LoginInput>();
  const login = useLogin();

  const onFinish = (values: LoginInput) => {
    const parsed = validateWithZod(loginSchema, values, form);
    if (parsed) login.mutate(parsed);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <Card style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Title level={3} style={{ marginBottom: 4 }}>
            SimpleInvoice
          </Title>
          <Text type="secondary">Sign in to continue</Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
          disabled={login.isPending}
        >
          <Form.Item
            name="username"
            label="Username"
            rules={[{ required: true, message: "Username is required" }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="e.g. 94756921275"
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: "Password is required" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Your password"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={login.isPending}
            >
              Sign in
            </Button>
          </Form.Item>
        </Form>

        <Alert
          style={{ marginTop: 16 }}
          type="info"
          showIcon
          title="Sandbox credentials"
          description="Username 94756921275 · Password Password@12345"
        />
      </Card>
    </div>
  );
}
