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
  UserOutlined,
  AppstoreOutlined
} from "@ant-design/icons";

import { Card, Col, Row, Space, Tag, Typography } from "antd";

import { useNavigate } from "react-router-dom";

import dayjs from "dayjs";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

// ----------------------------------------------------------------------
// Types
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
  modules: HomeModule[];
}

// ----------------------------------------------------------------------
// Module configuration
// ----------------------------------------------------------------------

const MODULE_GROUPS: HomeModuleGroup[] = [
  {
    title: "生产管理",
    description: "生产执行、工时及报工业务",
    icon: <ToolOutlined />,
    color: "#1677ff",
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
    description: "MES 业务基础信息维护",
    icon: <DatabaseOutlined />,
    color: "#722ed1",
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
    description: "系统用户、安全及权限管理",
    icon: <SafetyCertificateOutlined />,
    color: "#d48806",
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
// Home page
// ----------------------------------------------------------------------

export default function HomePage() {
  const navigate = useNavigate();

  const currentDate = useMemo(() => dayjs(), []);

  const moduleCount = useMemo(
    () =>
      MODULE_GROUPS.reduce((total, group) => total + group.modules.length, 0),
    []
  );

  return (
    <div
      style={{
        paddingBottom: 32,
        maxWidth: 1600,
        margin: "0 auto"
      }}
    >
      {/* -------------------------------------------------- */}
      {/* Welcome */}
      {/* -------------------------------------------------- */}

      <Card
        variant="borderless"
        style={{
          marginBottom: 24,
          borderRadius: 12,
          background: "#f0f5ff",
          overflow: "hidden"
        }}
        styles={{
          body: {
            padding: "28px 32px"
          }
        }}
      >
        <Row align="middle" justify="space-between" gutter={[24, 20]}>
          <Col xs={24} md={16}>
            <Space direction="vertical" size={14}>
              <Space align="center" size={10}>
                <HomeOutlined
                  style={{
                    color: "#1677ff",
                    fontSize: 18
                  }}
                />

                <Text
                  strong
                  style={{
                    color: "#1677ff",
                    fontSize: 12,
                    letterSpacing: 1.5
                  }}
                >
                  MES WORKSPACE
                </Text>

                <Tag color="blue">工作台</Tag>
              </Space>

              <Title
                level={2}
                style={{
                  margin: 0,
                  color: "#1d2129",
                  fontWeight: 600
                }}
              >
                欢迎使用 MES 管理系统
              </Title>

              <Text
                type="secondary"
                style={{
                  fontSize: 14
                }}
              >
                统一管理生产执行、仓储物流及业务交易， 提升企业数字化管理效率。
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
              <Text type="secondary">{currentDate.format("YYYY年MM月")}</Text>

              <Title
                style={{
                  fontSize: 48,
                  lineHeight: 1.2,
                  margin: "4px 0",
                  color: "#1677ff",
                  fontWeight: 600
                }}
              >
                {currentDate.format("DD")}
              </Title>

              <Text
                type="secondary"
                style={{
                  fontSize: 13
                }}
              >
                {currentDate.format("dddd")} ·{" "}
                {currentDate.format("YYYY-MM-DD")}
              </Text>
            </div>
          </Col>
        </Row>
      </Card>

      {/* -------------------------------------------------- */}
      {/* Overview */}
      {/* -------------------------------------------------- */}

      <Row
        gutter={[16, 16]}
        style={{
          marginBottom: 30
        }}
      >
        <Col xs={24} sm={8}>
          <Card
            variant="borderless"
            style={{
              borderRadius: 10
            }}
            styles={{
              body: {
                padding: "18px 22px"
              }
            }}
          >
            <Space align="center" size={16}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: "#e6f4ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#1677ff",
                  fontSize: 21
                }}
              >
                <AppstoreOutlined />
              </div>

              <div>
                <Text type="secondary">业务领域</Text>

                <Title
                  level={3}
                  style={{
                    margin: 0,
                    fontWeight: 600
                  }}
                >
                  {MODULE_GROUPS.length}
                </Title>
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card
            variant="borderless"
            style={{
              borderRadius: 10
            }}
            styles={{
              body: {
                padding: "18px 22px"
              }
            }}
          >
            <Space align="center" size={16}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: "#e6fffb",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#08979c",
                  fontSize: 21
                }}
              >
                <DatabaseOutlined />
              </div>

              <div>
                <Text type="secondary">功能模块</Text>

                <Title
                  level={3}
                  style={{
                    margin: 0,
                    fontWeight: 600
                  }}
                >
                  {moduleCount}
                </Title>
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card
            variant="borderless"
            style={{
              borderRadius: 10
            }}
            styles={{
              body: {
                padding: "18px 22px"
              }
            }}
          >
            <Space align="center" size={16}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: "#f9f0ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#722ed1",
                  fontSize: 21
                }}
              >
                <SafetyCertificateOutlined />
              </div>

              <div>
                <Text type="secondary">系统平台</Text>

                <Title
                  level={3}
                  style={{
                    margin: 0,
                    fontWeight: 600
                  }}
                >
                  MES
                </Title>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* -------------------------------------------------- */}
      {/* Business applications */}
      {/* -------------------------------------------------- */}

      <div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 18
          }}
        >
          <div>
            <Title
              level={4}
              style={{
                margin: 0,
                fontWeight: 600
              }}
            >
              业务应用
            </Title>

            <Text
              type="secondary"
              style={{
                fontSize: 13
              }}
            >
              按业务领域组织系统功能，快速访问业务应用
            </Text>
          </div>

          <Text
            type="secondary"
            style={{
              fontSize: 12
            }}
          >
            共 {moduleCount} 个应用
          </Text>
        </div>

        <Space
          direction="vertical"
          size={16}
          style={{
            width: "100%"
          }}
        >
          {MODULE_GROUPS.map((group) => (
            <Card
              key={group.title}
              variant="borderless"
              style={{
                borderRadius: 10
              }}
              styles={{
                body: {
                  padding: "22px 24px"
                }
              }}
            >
              {/* Group header */}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  marginBottom: 24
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
                    background: `${group.color}12`,
                    color: group.color,
                    fontSize: 20
                  }}
                >
                  {group.icon}
                </div>

                <div
                  style={{
                    flex: 1,
                    minWidth: 0
                  }}
                >
                  <Title
                    level={5}
                    style={{
                      margin: 0,
                      fontWeight: 600
                    }}
                  >
                    {group.title}
                  </Title>

                  <Text
                    type="secondary"
                    style={{
                      fontSize: 12
                    }}
                  >
                    {group.description}
                  </Text>
                </div>

                <Tag
                  bordered={false}
                  style={{
                    color: group.color,
                    background: `${group.color}12`,
                    marginInlineEnd: 0
                  }}
                >
                  {group.modules.length} 个应用
                </Tag>
              </div>

              {/* Module cards */}

              <Row gutter={[14, 14]}>
                {group.modules.map((module) => (
                  <Col
                    key={module.path}
                    xs={24}
                    sm={12}
                    md={8}
                    lg={group.modules.length === 4 ? 6 : 8}
                  >
                    <Card
                      hoverable
                      size="small"
                      onClick={() => navigate(module.path)}
                      style={{
                        height: "100%",
                        borderRadius: 8,
                        borderColor: "#f0f0f0",
                        transition: "all 0.2s ease"
                      }}
                      styles={{
                        body: {
                          padding: 18
                        }
                      }}
                    >
                      <Space
                        orientation="vertical"
                        size={14}
                        style={{
                          width: "100%"
                        }}
                      >
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: 8,
                            background: `${group.color}12`,
                            color: group.color,
                            fontSize: 19
                          }}
                        >
                          {module.icon}
                        </div>

                        <div>
                          <Text
                            strong
                            style={{
                              fontSize: 14,
                              color: "#262626"
                            }}
                          >
                            {module.title}
                          </Text>

                          <div
                            style={{
                              marginTop: 7,
                              minHeight: 36
                            }}
                          >
                            <Text
                              type="secondary"
                              style={{
                                fontSize: 12,
                                lineHeight: 1.6
                              }}
                            >
                              {module.description}
                            </Text>
                          </div>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            paddingTop: 8,
                            borderTop: "1px solid #f5f5f5"
                          }}
                        >
                          <Text
                            style={{
                              color: group.color,
                              fontSize: 12
                            }}
                          >
                            进入应用
                          </Text>

                          <ArrowRightOutlined
                            style={{
                              fontSize: 12,
                              color: group.color
                            }}
                          />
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

      {/* -------------------------------------------------- */}
      {/* Footer */}
      {/* -------------------------------------------------- */}

      <div
        style={{
          textAlign: "center",
          marginTop: 30,
          padding: "12px 0"
        }}
      >
        <Text
          type="secondary"
          style={{
            fontSize: 12
          }}
        >
          MES Management System
        </Text>
      </div>
    </div>
  );
}
