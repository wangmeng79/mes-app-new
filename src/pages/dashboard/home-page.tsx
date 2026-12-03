import { useMemo } from "react";

import { 
  AuditOutlined,
  ArrowRightOutlined,
  BarcodeOutlined,
  ClockCircleOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  HomeOutlined,
  SafetyCertificateOutlined,
  TagsOutlined,
  TeamOutlined,
  ToolOutlined,
  UserOutlined
} from "@ant-design/icons";

import {  Card, Col, Row, Space, Tag, Typography } from "antd";

import { useNavigate } from "react-router-dom";

import dayjs from "dayjs";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

// ----------------------------------------------------------------------
// 业务模块类型
// ----------------------------------------------------------------------

interface HomeModule {
  title: string;
  description: string;
  path: string;
  icon: React.ReactNode;
}

interface HomeModuleGroup {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  background: string;
  modules: HomeModule[];
}

// ----------------------------------------------------------------------
// 首页业务模块配置
// ----------------------------------------------------------------------

const MODULE_GROUPS: HomeModuleGroup[] = [
  {
    title: "生产管理",
    description: "生产工时及报工业务",
    icon: <ToolOutlined />,
    color: "#1677ff",
    background: "#e6f4ff",
    modules: [
      {
        title: "工时管理",
        description: "生产报工记录查询及管理",
        path: "/work-sheets",
        icon: <ClockCircleOutlined />
      },
      {
        title: "工时汇总",
        description: "员工工时统计及汇总分析",
        path: "/work-sheet-summary",
        icon: <FileTextOutlined />
      }
    ]
  },
  {
    title: "基础资料",
    description: "维护 MES 业务基础信息",
    icon: <DatabaseOutlined />,
    color: "#722ed1",
    background: "#f9f0ff",
    modules: [
      {
        title: "员工管理",
        description: "员工基础信息及人员档案",
        path: "/employee",
        icon: <TeamOutlined />
      },
      {
        title: "标签管理",
        description: "标签模板及打印配置",
        path: "/label",
        icon: <TagsOutlined />
      },
      {
        title: "库位管理",
        description: "仓库库位及库位信息维护",
        path: "/locations",
        icon: <DatabaseOutlined />
      }
    ]
  },
  {
    title: "仓储管理",
    description: "库存业务及交易记录管理",
    icon: <DatabaseOutlined />,
    color: "#08979c",
    background: "#e6fffb",
    modules: [
      {
        title: "库存盘点",
        description: "库存盘点任务及盘点记录",
        path: "/inventory-counting",
        icon: <AuditOutlined />
      },
      {
        title: "交易单据",
        description: "采购、销售及库存交易记录",
        path: "/inventory/transaction-orders",
        icon: <FileTextOutlined />
      },
      {
        title: "序列号管理",
        description: "产品 SN 序列号查询及管理",
        path: "/serial-number",
        icon: <BarcodeOutlined />
      }
    ]
  },
  {
    title: "系统管理",
    description: "系统用户及安全权限管理",
    icon: <SafetyCertificateOutlined />,
    color: "#d48806",
    background: "#fff7e6",
    modules: [
      {
        title: "用户管理",
        description: "系统用户及账户维护",
        path: "/system/users",
        icon: <UserOutlined />
      },
      {
        title: "角色管理",
        description: "系统角色及角色分配",
        path: "/system/roles",
        icon: <TeamOutlined />
      },
      {
        title: "权限管理",
        description: "系统功能权限配置",
        path: "/system/permissions",
        icon: <SafetyCertificateOutlined />
      },
      {
        title: "审计日志",
        description: "系统业务操作审计记录",
        path: "/system/audit-logs",
        icon: <FileTextOutlined />
      }
    ]
  }
];


// ----------------------------------------------------------------------

export default function HomePage() {
  const navigate = useNavigate();

  const currentDate = useMemo(() => {
    return dayjs().format("YYYY年MM月DD日");
  }, []);

  const weekDay = useMemo(() => {
    return dayjs().format("dddd");
  }, []);

  const moduleCount = MODULE_GROUPS.reduce(
    (total, group) => total + group.modules.length,
    0
  );

  // --------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------

  return (
    <div style={{ paddingBottom: 24 }}>
      {/* -------------------------------------------------- */}
      {/* 欢迎区域 */}
      {/* -------------------------------------------------- */}

      <Card
        variant="borderless"
        style={{
          marginBottom: 24,
          borderRadius: 12,
          overflow: "hidden",
          background:
            "linear-gradient(120deg, #e6f4ff 0%, #f0f5ff 55%, #ffffff 100%)"
        }}
        styles={{
          body: {
            padding: "30px 32px"
          }
        }}
      >
        <Row align="middle" justify="space-between" gutter={[24, 24]}>
          <Col xs={24} md={16}>
            <Space direction="vertical" size={12}>
              <Space align="center">
                <HomeOutlined
                  style={{
                    fontSize: 20,
                    color: "#1677ff"
                  }}
                />

                <Text
                  strong
                  style={{
                    color: "#1677ff",
                    fontSize: 13,
                    letterSpacing: 1
                  }}
                >
                  MES MANAGEMENT SYSTEM
                </Text>

                <Tag color="blue">工作台</Tag>
              </Space>

              <Title
                level={2}
                style={{
                  margin: 0,
                  color: "#1f1f1f"
                }}
              >
                MES 业务工作台
              </Title>

              <Text type="secondary">
                欢迎使用制造执行管理系统，统一管理生产、 仓储及业务交易。
              </Text>
            </Space>
          </Col>

          <Col xs={24} md={8}>
            <div
              style={{
                textAlign: "right",
                paddingRight: 8
              }}
            >
              <Text type="secondary">今天是</Text>

              <Title
                level={1}
                style={{
                  margin: "4px 0",
                  color: "#1677ff",
                  fontSize: 42
                }}
              >
                {dayjs().format("DD")}
              </Title>

              <Title
                level={5}
                style={{
                  margin: 0,
                  color: "#595959"
                }}
              >
                {dayjs().format("YYYY年MM月")}
              </Title>

              <Text type="secondary">
                {weekDay} · {currentDate}
              </Text>
            </div>
          </Col>
        </Row>
      </Card>

      {/* -------------------------------------------------- */}
      {/* 业务模块 */}
      {/* -------------------------------------------------- */}

      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 18
          }}
        >
          <div>
            <Title level={4} style={{ margin: 0 }}>
              业务模块
            </Title>

            <Text type="secondary">按业务领域组织系统功能</Text>
          </div>

          <Tag color="blue">
            {MODULE_GROUPS.length} 个业务领域 · {moduleCount} 个功能
          </Tag>
        </div>

        <Space orientation="vertical" size={20} style={{ width: "100%" }}>
          {MODULE_GROUPS.map((group) => (
            <Card
              key={group.title}
              variant="borderless"
              style={{
                borderRadius: 10
              }}
              styles={{
                body: {
                  padding: 20
                }
              }}
            >
              {/* 模块分组标题 */}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 20
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: group.background,
                    color: group.color,
                    fontSize: 20
                  }}
                >
                  {group.icon}
                </div>

                <div>
                  <Title level={5} style={{ margin: 0 }}>
                    {group.title}
                  </Title>

                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {group.description}
                  </Text>
                </div>

                <div style={{ marginLeft: "auto" }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {group.modules.length} 个功能
                  </Text>
                </div>
              </div>

              {/* 模块入口 */}

              <Row gutter={[12, 12]}>
                {group.modules.map((module) => (
                  <Col
                    xs={24}
                    sm={12}
                    lg={group.modules.length === 4 ? 6 : 8}
                    key={module.path}
                  >
                    <Card
                      hoverable
                      size="small"
                      onClick={() => navigate(module.path)}
                      style={{
                        height: "100%",
                        borderRadius: 8,
                        borderColor: "#f0f0f0"
                      }}
                      styles={{
                        body: {
                          padding: 16
                        }
                      }}
                    >
                      <Space
                        orientation="vertical"
                        size={12}
                        style={{ width: "100%" }}
                      >
                        <div
                          style={{
                            fontSize: 22,
                            color: group.color
                          }}
                        >
                          {module.icon}
                        </div>

                        <div>
                          <Text strong>{module.title}</Text>

                          <div style={{ marginTop: 6 }}>
                            <Text
                              type="secondary"
                              style={{
                                fontSize: 12
                              }}
                            >
                              {module.description}
                            </Text>
                          </div>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "flex-end"
                          }}
                        >
                          <Text
                            style={{
                              color: group.color,
                              fontSize: 12
                            }}
                          >
                            进入 <ArrowRightOutlined />
                          </Text>
                        </div>
                      </Space>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card>
          ))}
        </Space>
      </div>
    </div>
  );
}
