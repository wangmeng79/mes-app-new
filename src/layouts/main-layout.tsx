import React, { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Breadcrumb,
  Button,
  Dropdown,
  Layout,
  Menu,
  Space,
  Typography,
  theme
} from "antd";
import type { MenuProps } from "antd";

import {
  AppstoreOutlined,
  DatabaseOutlined,
  DownOutlined,
  HomeOutlined,
  LockOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SafetyCertificateOutlined,
  ToolOutlined,
  UserOutlined
} from "@ant-design/icons";

import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuthContext } from "src/auth/hooks/use-auth-context";
import { signOut } from "src/api/auth";

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

// 直接使用 Ant Design Menu 类型
type MenuItem = Exclude<Required<MenuProps>["items"][number], null>;

interface MenuMatch {
  selectedKey: string;
  openKeys: string[];
  path: MenuItem[];
}

export const NAV_CONFIG: MenuProps["items"] = [
  // 工作台
  {
    key: "/home",
    icon: <HomeOutlined />,
    label: "工作台"
  },

  // 基础资料
  {
    key: "group-basic",
    icon: <DatabaseOutlined />,
    label: "基础资料",
    children: [
      {
        key: "/basic/employees",

        label: "员工管理"
      },
      {
        key: "/basic/labels",

        label: "标签管理"
      },
      {
        key: "/basic/locations",

        label: "库位管理"
      }
    ]
  },

  // 仓储管理
  {
    key: "group-warehouse",
    icon: <AppstoreOutlined />,
    label: "仓储管理",
    children: [
      {
        key: "/warehouse/transaction-orders",

        label: "交易单据"
      },
      {
        key: "/warehouse/picking-orders",

        label: "拣货单"
      },
      {
        key: "/warehouse/location-inventory",

        label: "库存查询"
      },
      {
        key: "/warehouse/inventory-counting",

        label: "库存盘点"
      },

      {
        key: "/warehouse/serial-numbers",

        label: "序列号管理"
      }
    ]
  },

  // 生产管理
  {
    key: "group-production",
    icon: <ToolOutlined />,
    label: "生产管理",
    children: [
      {
        key: "/production/assembly-orders",

        label: "组装管理"
      },
      {
        key: "/production/work-sheets",

        label: "工时报工"
      },
      {
        key: "/production/work-sheet-summary",

        label: "工时汇总"
      }
    ]
  },

  {
    type: "divider"
  },

  // 系统管理
  {
    key: "group-system",
    icon: <SafetyCertificateOutlined />,
    label: "系统管理",
    children: [
      {
        key: "/system/users",

        label: "用户管理"
      },
      {
        key: "/system/roles",

        label: "角色管理"
      },
      {
        key: "/system/permissions",

        label: "权限管理"
      },
      {
        key: "/system/audit-logs",
        label: "审计日志"
      }
    ]
  }
];

// ==================== 菜单辅助方法 ====================

const getMenuKey = (item: MenuItem): string | undefined => {
  if ("key" in item && typeof item.key === "string") {
    return item.key;
  }

  return undefined;
};

const getMenuChildren = (item: MenuItem): MenuItem[] => {
  if ("children" in item && Array.isArray(item.children)) {
    return item.children as MenuItem[];
  }

  return [];
};

const getMenuLabel = (item: MenuItem): React.ReactNode => {
  if ("label" in item) {
    return item.label;
  }

  return null;
};

const isMenuGroup = (item: MenuItem): boolean =>
  "type" in item && item.type === "group";

const isMenuDivider = (item: MenuItem): boolean =>
  "type" in item && item.type === "divider";

/**
 * 根据当前路由查找菜单
 *
 * selectedKey: 当前选中的菜单
 * openKeys: 需要展开的父级菜单
 * path: 当前菜单完整层级
 */
const getMenuMatch = (
  items: MenuItem[],
  pathname: string,
  ancestors: MenuItem[] = []
): MenuMatch => {
  for (const item of items) {
    if (isMenuDivider(item)) {
      continue;
    }

    // 菜单分组不参与路由层级
    if (isMenuGroup(item)) {
      const matched = getMenuMatch(getMenuChildren(item), pathname, ancestors);

      if (matched.selectedKey) {
        return matched;
      }

      continue;
    }

    const key = getMenuKey(item);
    const children = getMenuChildren(item);

    // 优先匹配子菜单
    if (children.length > 0) {
      const matched = getMenuMatch(
        children,
        pathname,
        key ? [...ancestors, item] : ancestors
      );

      if (matched.selectedKey) {
        return matched;
      }
    }

    // 匹配当前菜单
    if (key && (pathname === key || pathname.startsWith(`${key}/`))) {
      return {
        selectedKey: key,
        openKeys: ancestors
          .map(getMenuKey)
          .filter((value): value is string => Boolean(value)),
        path: [...ancestors, item]
      };
    }
  }

  return {
    selectedKey: "",
    openKeys: [],
    path: []
  };
};

// ==================== MainLayout ====================

export function MainLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useAuthContext();

  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  const {
    token: { colorBgContainer, colorBorderSecondary, colorPrimary }
  } = theme.useToken();

  // 当前菜单匹配结果
  const matchedMenu = useMemo(
    () => getMenuMatch((NAV_CONFIG ?? []) as MenuItem[], pathname),
    [pathname]
  );

  // ==================== 菜单展开 ====================

  useEffect(() => {
    if (matchedMenu.openKeys.length > 0 && !collapsed) {
      setOpenKeys((prev) =>
        Array.from(new Set([...prev, ...matchedMenu.openKeys]))
      );
    }
  }, [matchedMenu.openKeys, collapsed]);

  // ==================== 菜单事件 ====================

  const handleMenuClick: MenuProps["onClick"] = ({ key }) => {
    if (!key.startsWith("/")) {
      return;
    }

    navigate(key);

    if (mobile) {
      setCollapsed(true);
    }
  };

  const handleOpenChange: MenuProps["onOpenChange"] = (keys) => {
    setOpenKeys(keys);
  };

  // ==================== 用户菜单 ====================

  const handleUserMenuClick: MenuProps["onClick"] = async ({ key }) => {
    switch (key) {
      case "profile":
        navigate("/change-password");
        break;

      case "logout":
        try {
          await signOut();
        } catch (error) {
          console.error("退出登录请求失败:", error);
        } finally {
          navigate("/auth/sign-in", {
            replace: true
          });
        }
        break;

      default:
        break;
    }
  };

  const userMenuItems: MenuProps["items"] = [
    {
      key: "profile",
      icon: <LockOutlined />,
      label: "修改密码",
      danger: false
    },
    {
      type: "divider"
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "退出登录",
      danger: true
    }
  ];

  // ==================== 面包屑 ====================

  const breadcrumbItems = useMemo(() => {
    const items: {
      title: React.ReactNode;
      onClick?: () => void;
    }[] = [
      {
        title: (
          <Space size={6}>
            <HomeOutlined />
            <span>首页</span>
          </Space>
        ),
        onClick: () => navigate("/home")
      }
    ];

    matchedMenu.path.forEach((item) => {
      const key = getMenuKey(item);

      if (!key || key === "/home") {
        return;
      }

      items.push({
        title: getMenuLabel(item)
      });
    });

    return items;
  }, [matchedMenu.path, navigate]);

  // ==================== 页面布局 ====================

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* 左侧导航 */}
      <Sider
        width={256}
        collapsible
        collapsed={collapsed}
        collapsedWidth={80}
        trigger={null}
        breakpoint="lg"
        onBreakpoint={(broken) => {
          setMobile(broken);
          setCollapsed(broken);
        }}
        theme="light"
        style={{
          background: colorBgContainer,
          borderRight: `1px solid ${colorBorderSecondary}`,
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "auto"
        }}
      >
        {/* Logo */}
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: collapsed ? 8 : "0 20px",
            borderBottom: `1px solid ${colorBorderSecondary}`
          }}
        >
          <Space size={10}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: colorPrimary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 19
              }}
            >
              <AppstoreOutlined />
            </div>

            {!collapsed && (
              <Title
                level={5}
                style={{
                  margin: 0,
                  whiteSpace: "nowrap"
                }}
              >
                MES 管理系统
              </Title>
            )}
          </Space>
        </div>

        {/* 菜单 */}
        <div style={{ padding: "16px 10px" }}>
          {!collapsed && (
            <Text
              type="secondary"
              style={{
                fontSize: 11,
                padding: "0 12px",
                display: "block",
                marginBottom: 10
              }}
            >
              MENU
            </Text>
          )}

          <Menu
            mode="inline"
            theme="light"
            items={NAV_CONFIG}
            selectedKeys={
              matchedMenu.selectedKey ? [matchedMenu.selectedKey] : []
            }
            openKeys={collapsed ? [] : openKeys}
            onOpenChange={handleOpenChange}
            onClick={handleMenuClick}
            style={{
              borderInlineEnd: 0,
              background: "transparent"
            }}
          />
        </div>
      </Sider>

      {/* 主区域 */}
      <Layout style={{ minWidth: 0 }}>
        {/* 顶部导航 */}
        <Header
          style={{
            height: 64,
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: colorBgContainer,
            borderBottom: `1px solid ${colorBorderSecondary}`,
            position: "sticky",
            top: 0,
            zIndex: 10
          }}
        >
          <Space size={16}>
            <Button
              type="text"
              size="large"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed((prev) => !prev)}
            />

            <div>
              <Breadcrumb items={breadcrumbItems} />
            </div>
          </Space>

          <Space size={16}>
            <Dropdown
              menu={{
                items: userMenuItems,
                onClick: handleUserMenuClick
              }}
              placement="bottomRight"
              trigger={["click"]}
            >
              <Space
                style={{
                  cursor: "pointer",
                  padding: "6px 10px",
                  borderRadius: 8
                }}
              >
                <Avatar
                  size={34}
                  icon={<UserOutlined />}
                  style={{ background: colorPrimary }}
                />

                <div style={{ lineHeight: 1.4 }}>
                  <Text strong style={{ display: "block" }}>
                    {user?.displayName || user?.userName || "未知用户"}
                  </Text>

                  <Text type="secondary" style={{ fontSize: 11 }}>
                    {user?.userName}
                  </Text>
                </div>

                <DownOutlined style={{ fontSize: 11 }} />
              </Space>
            </Dropdown>
          </Space>
        </Header>

        {/* 页面内容 */}
        <Content
          style={{
            margin: "24px 16px",
            padding: 24,
            minHeight: 280
            // background: colorBgContainer,
            // borderRadius: borderRadiusLG,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

export default MainLayout;
