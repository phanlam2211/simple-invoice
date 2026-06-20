"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layout, Button, Space, Typography, Grid } from "antd";
import { LogoutOutlined, FileTextOutlined, PlusOutlined } from "@ant-design/icons";
import { useAuthStore } from "@/features/auth/store";
import { useLogout } from "@/features/auth/hooks";
import type { SessionUser } from "@/lib/schemas/auth";

const { Header, Content } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

export function AppShell({
  user,
  children,
}: {
  user: SessionUser | null;
  children: ReactNode;
}) {
  const setUser = useAuthStore((s) => s.setUser);
  const storeUser = useAuthStore((s) => s.user);
  const logout = useLogout();
  const pathname = usePathname();
  const screens = useBreakpoint();

  // Hydrate the client store with the server-known user once on mount.
  useEffect(() => {
    setUser(user);
  }, [user, setUser]);

  const displayName =
    [storeUser?.firstName, storeUser?.lastName].filter(Boolean).join(" ") ||
    storeUser?.username ||
    "";

  const isNew = pathname?.startsWith("/invoices/new");

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          paddingInline: 16,
          background: "#fff",
          borderBottom: "1px solid #f0f0f0",
        }}
      >
        <Space size="middle">
          <Link href="/invoices">
            <Text strong style={{ fontSize: 18 }}>
              SimpleInvoice
            </Text>
          </Link>
          {!isNew && (
            <Link href="/invoices">
              <Button type="text" icon={<FileTextOutlined />}>
                {screens.sm ? "Invoices" : ""}
              </Button>
            </Link>
          )}
          <Link href="/invoices/new">
            <Button type="text" icon={<PlusOutlined />}>
              {screens.sm ? "New invoice" : ""}
            </Button>
          </Link>
        </Space>

        <Space size="small">
          {screens.sm && displayName && (
            <Text type="secondary">{displayName}</Text>
          )}
          <Button
            icon={<LogoutOutlined />}
            onClick={() => logout.mutate()}
            loading={logout.isPending}
          >
            {screens.sm ? "Sign out" : ""}
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: 16, maxWidth: 1100, width: "100%", margin: "0 auto" }}>
        {children}
      </Content>
    </Layout>
  );
}
