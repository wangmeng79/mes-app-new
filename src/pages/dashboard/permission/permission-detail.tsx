import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Alert,
  Button,
  Card,
  Space,
  Spin,
  Tag,
  Typography,
  message
} from "antd";

import {
  SafetyOutlined,
  TeamOutlined,
  IdcardOutlined,
  LockOutlined
} from "@ant-design/icons";

import {
  getPermission,
  getPermissionRoles,
  updatePermission,
  updatePermissionRoles
} from "src/api/permission";

import { getRoles } from "src/api/role";

import { getErrorMessage } from "src/lib/error";

import type {
  IPermissionItem,
  IPermissionRole,
  UpdatePermissionDto
} from "src/types/permission";

import type { IRoleItem } from "src/types/role";

import PermissionBasicInfo from "src/components/permission/detail/permission-basic-info";

import PermissionRoleSection from "src/components/permission/detail/permission-role-section";
import DetailPageLayout from "src/layouts/detail-page-layout";

// ----------------------------------------------------------------------

const { Title, Text } = Typography;

const ROLE_PAGE_SIZE = 100;

// ----------------------------------------------------------------------

export default function PermissionDetail() {
  const navigate = useNavigate();

  const { id } = useParams<{ id: string }>();

  const permissionId = Number(id);

  // ------------------------------------------------------------
  // 权限详情
  // ------------------------------------------------------------

  const [permission, setPermission] = useState<IPermissionItem | null>(null);

  // ------------------------------------------------------------
  // 系统全部角色
  // ------------------------------------------------------------

  const [roles, setRoles] = useState<IRoleItem[]>([]);

  // ------------------------------------------------------------
  // 当前权限已分配角色
  // ------------------------------------------------------------

  const [permissionRoles, setPermissionRoles] = useState<IPermissionRole[]>([]);

  // ------------------------------------------------------------
  // Loading
  // ------------------------------------------------------------

  const [loading, setLoading] = useState(true);

  const [roleLoading, setRoleLoading] = useState(false);

  // ------------------------------------------------------------
  // Submitting
  // ------------------------------------------------------------

  const [infoSubmitting, setInfoSubmitting] = useState(false);

  const [roleSubmitting, setRoleSubmitting] = useState(false);

  // ------------------------------------------------------------
  // 获取权限详情
  // ------------------------------------------------------------

  const fetchPermission = useCallback(async () => {
    const result = await getPermission(permissionId);

    setPermission(result);
  }, [permissionId]);

  // ------------------------------------------------------------
  // 获取权限关联角色
  // ------------------------------------------------------------

  const fetchPermissionRoles = useCallback(async () => {
    const result = await getPermissionRoles(permissionId);

    setPermissionRoles(result);
  }, [permissionId]);

  // ------------------------------------------------------------
  // 获取系统全部角色
  // ------------------------------------------------------------

  const fetchRoles = useCallback(async () => {
    setRoleLoading(true);

    try {
      const firstPage = await getRoles({
        pageIndex: 1,
        pageSize: ROLE_PAGE_SIZE
      });

      let allRoles = [...firstPage.Items];

      if (firstPage.TotalPages > 1) {
        const requests = Array.from(
          { length: firstPage.TotalPages - 1 },
          (_, index) =>
            getRoles({
              pageIndex: index + 2,
              pageSize: ROLE_PAGE_SIZE
            })
        );

        const results = await Promise.all(requests);

        results.forEach((result) => {
          allRoles = allRoles.concat(result.Items);
        });
      }

      setRoles(allRoles);
    } finally {
      setRoleLoading(false);
    }
  }, []);

  // ------------------------------------------------------------
  // 初始化
  // ------------------------------------------------------------

  const fetchDetail = useCallback(async () => {
    if (!Number.isInteger(permissionId) || permissionId <= 0) {
      message.error("权限 ID 无效");
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      await Promise.all([
        fetchPermission(),
        fetchPermissionRoles(),
        fetchRoles()
      ]);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [permissionId, fetchPermission, fetchPermissionRoles, fetchRoles]);

  useEffect(() => {
    void fetchDetail();
  }, [fetchDetail]);

  // ------------------------------------------------------------
  // 修改权限基本信息
  // ------------------------------------------------------------

  const handleSaveInfo = async (params: UpdatePermissionDto) => {
    if (!permission) return;

    setInfoSubmitting(true);

    try {
      await updatePermission(permission.Id, params);

      message.success("权限信息修改成功");

      const result = await getPermission(permission.Id);

      setPermission(result);
    } catch (error) {
      message.error(getErrorMessage(error));
      throw error;
    } finally {
      setInfoSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 分配角色
  // ------------------------------------------------------------

  const handleAssignRoles = async (selectedRoleIds: string[]) => {
    if (!permission) return;

    setRoleSubmitting(true);

    try {
      const currentRoleIds = permissionRoles.map((role) => role.Id);

      const roleIds = Array.from(
        new Set([...currentRoleIds, ...selectedRoleIds])
      );

      await updatePermissionRoles(permission.Id, {
        RoleIds: roleIds
      });

      message.success("角色分配成功");

      await fetchPermissionRoles();
    } catch (error) {
      message.error(getErrorMessage(error));
      throw error;
    } finally {
      setRoleSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 移除角色
  // ------------------------------------------------------------

  const handleRemoveRole = async (roleId: string) => {
    if (!permission) return;

    setRoleSubmitting(true);

    try {
      const roleIds = permissionRoles
        .filter((role) => role.Id !== roleId)
        .map((role) => role.Id);

      await updatePermissionRoles(permission.Id, {
        RoleIds: roleIds
      });

      message.success("角色移除成功");

      await fetchPermissionRoles();
    } catch (error) {
      message.error(getErrorMessage(error));
      throw error;
    } finally {
      setRoleSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // Tab 配置
  // ------------------------------------------------------------

  const tabItems = useMemo(() => {
    if (!permission) return [];

    return [
      {
        key: "basic",
        label: (
          <Space>
            <SafetyOutlined />
            基本信息
          </Space>
        ),
        children: (
          <PermissionBasicInfo
            permission={permission}
            loading={false}
            submitting={infoSubmitting}
            onSave={handleSaveInfo}
          />
        )
      },
      {
        key: "roles",
        label: (
          <Space>
            <TeamOutlined />
            角色维护
            <Tag>{permissionRoles.length}</Tag>
          </Space>
        ),
        children: (
          <PermissionRoleSection
            roles={roles}
            permissionRoles={permissionRoles}
            loading={roleLoading}
            submitting={roleSubmitting}
            onAssign={handleAssignRoles}
            onRemove={handleRemoveRole}
          />
        )
      }
    ];
  }, [
    permission,
    roles,
    permissionRoles,
    roleLoading,
    roleSubmitting,
    infoSubmitting
  ]);

  // ------------------------------------------------------------
  // 参数验证
  // ------------------------------------------------------------

  if (!id || !Number.isInteger(permissionId) || permissionId <= 0) {
    return (
      <Alert
        type="error"
        showIcon
        message="参数错误"
        description="权限 ID 无效"
        action={
          <Button onClick={() => navigate("/system/permissions")}>
            返回权限列表
          </Button>
        }
      />
    );
  }

  // ------------------------------------------------------------
  // 页面加载
  // ------------------------------------------------------------

  if (loading) {
    return (
      <Card variant="borderless">
        <div
          style={{
            minHeight: 300,
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          <Spin size="large" />
        </div>
      </Card>
    );
  }

  // ------------------------------------------------------------
  // 权限不存在
  // ------------------------------------------------------------

  if (!permission) {
    return (
      <Alert
        type="error"
        showIcon
        message="权限不存在或加载失败"
        action={
          <Space>
            <Button onClick={() => void fetchDetail()}>重新加载</Button>

            <Button onClick={() => navigate("/system/permissions")}>
              返回权限列表
            </Button>
          </Space>
        }
      />
    );
  }

  // ------------------------------------------------------------
  // 页面
  // ------------------------------------------------------------

  return (
    <DetailPageLayout
      title="权限详情"
      description="查看和维护权限信息及关联角色"
      icon={<SafetyOutlined />}
      onBack={() => navigate("/system/permissions")}
      tabs={tabItems}
      summary={
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 20
            }}
          >
            <Space size={16} align="center">
              <div
                style={{
                  width: 56,
                  height: 56,
                  flexShrink: 0,
                  borderRadius: 12,
                  background: "#e6f4ff",
                  color: "#1677ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 28
                }}
              >
                <SafetyOutlined />
              </div>

              <div>
                <Space align="center" size={8}>
                  <Title level={5} style={{ margin: 0 }}>
                    {permission.Name}
                  </Title>

                  <Tag color={permission.IsEnabled ? "success" : "default"}>
                    {permission.IsEnabled ? "已启用" : "已禁用"}
                  </Tag>
                </Space>

                <div style={{ marginTop: 8 }}>
                  <Space size={6}>
                    <IdcardOutlined style={{ color: "#8c8c8c" }} />
                    <Text type="secondary">权限编码：</Text>
                    <Text code copyable>
                      {permission.Code}
                    </Text>
                  </Space>
                </div>

                <div style={{ marginTop: 6 }}>
                  <Space size={6}>
                    <Text type="secondary">所属模块：</Text>
                    {permission.Module ? (
                      <Tag color="blue">{permission.Module}</Tag>
                    ) : (
                      <Text type="secondary">未分类</Text>
                    )}
                  </Space>
                </div>
              </div>
            </Space>

            <div
              style={{
                minWidth: 110,
                padding: "12px 24px",
                textAlign: "center",
                background: "#fafafa",
                borderRadius: 8
              }}
            >
              <LockOutlined style={{ fontSize: 22, color: "#1677ff" }} />

              <Title level={4} style={{ margin: "4px 0" }}>
                {permissionRoles.length}
              </Title>

              <Text type="secondary">关联角色</Text>
            </div>
          </div>
        </>
      }
    />
  );
}
