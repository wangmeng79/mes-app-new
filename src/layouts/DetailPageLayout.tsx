import type { ReactNode } from "react";

import { ArrowLeftOutlined } from "@ant-design/icons";

import { Button, Card, Space, Tabs, Typography } from "antd";

import type { TabsProps } from "antd";

const { Title, Text } = Typography;

interface DetailPageLayoutProps {
  title: string;
  description: string;
  icon: ReactNode;
  summary: ReactNode;
  tabs: TabsProps["items"];
  onBack: () => void;
  defaultActiveKey?: string;
}

export default function DetailPageLayout({
  title,
  description,
  icon,
  summary,
  tabs,
  onBack,
  defaultActiveKey = "basic"
}: DetailPageLayoutProps) {
  return (
    <div style={{ paddingBottom: 24 }}>
      {/* 页面标题 */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 20
        }}
      >
        <Space size={12} align="center">
          <div
            style={{
              width: 42,
              height: 42,
              flexShrink: 0,
              borderRadius: 10,
              background: "#e6f4ff",
              color: "#1677ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 21
            }}
          >
            {icon}
          </div>

          <div>
            <Title level={4} style={{ margin: 0 }}>
              {title}
            </Title>

            <Text type="secondary" style={{ fontSize: 13 }}>
              {description}
            </Text>
          </div>
        </Space>

        <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
          返回列表
        </Button>
      </div>

      {/* 主体信息 */}
      <Card
        variant="borderless"
        styles={{
          body: {
            padding: 20
          }
        }}
      >
        {summary}
      </Card>

      {/* 维护内容 */}
      <Card
        variant="borderless"
        style={{ marginTop: 16 }}
        styles={{
          body: {
            padding: 20
          }
        }}
      >
        <Tabs
          defaultActiveKey={defaultActiveKey}
          items={tabs}
          destroyOnHidden={false}
        />
      </Card>
    </div>
  );
}
