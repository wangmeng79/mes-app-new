import { useCallback, useEffect, useState } from "react";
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
  AppstoreOutlined,
  LockOutlined,
  IdcardOutlined
} from "@ant-design/icons";

import {
  getRole,
  getRolePermissions,
  updateRole,
  updateRolePermissions,
  getRoleUsers,
  updateRoleUsers
} from "src/api/role";

import { getPermissions } from "src/api/permission";
import { getUsers } from "src/api/user";

import { getErrorMessage } from "src/lib/error";

import type { IRoleDetail, IRolePermission, IRoleUser } from "src/types/role";

import type { IPermissionItem } from "src/types/permission";

import type { IUserItem } from "src/types/user";

import RoleBasicInfo from "src/components/role/detail/role-basic-info";
import type { RoleInfoForm } from "src/components/role/detail/role-basic-info";

import RolePermissionSection from "src/components/role/detail/role-permission-section";

import RoleUserSection from "src/components/role/detail/role-user-section";
import DetailPageLayout from "src/layouts/detail-page-layout";

const { Title, Text } = Typography;

const PERMISSION_PAGE_SIZE = 100;
const USER_PAGE_SIZE = 100;

export default function RoleDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  // ------------------------------------------------------------
  // State
  // ------------------------------------------------------------

  const [role, setRole] = useState<IRoleDetail | null>(null);

  // 系统全部权限
  const [permissions, setPermissions] = useState<IPermissionItem[]>([]);

  // 当前角色已分配权限
  const [rolePermissions, setRolePermissions] = useState<IRolePermission[]>([]);

  // 系统全部用户
  const [users, setUsers] = useState<IUserItem[]>([]);

  // 当前角色已分配用户
  const [roleUsers, setRoleUsers] = useState<IRoleUser[]>([]);

  // ------------------------------------------------------------
  // Loading
  // ------------------------------------------------------------

  const [loading, setLoading] = useState(true);
  const [permissionLoading, setPermissionLoading] = useState(false);
  const [userLoading, setUserLoading] = useState(false);

  // ------------------------------------------------------------
  // Submitting
  // ------------------------------------------------------------

  const [infoSubmitting, setInfoSubmitting] = useState(false);
  const [permissionSubmitting, setPermissionSubmitting] = useState(false);
  const [userSubmitting, setUserSubmitting] = useState(false);

  // ------------------------------------------------------------
  // 获取角色详情
  // ------------------------------------------------------------

  const fetchRole = useCallback(async () => {
    if (!id) return;

    const result = await getRole(id);
    setRole(result);
  }, [id]);

  // ------------------------------------------------------------
  // 获取角色权限
  // ------------------------------------------------------------

  const fetchRolePermissions = useCallback(async () => {
    if (!id) return;

    const result = await getRolePermissions(id);
    setRolePermissions(result);
  }, [id]);

  // ------------------------------------------------------------
  // 获取角色用户
  // ------------------------------------------------------------

  const fetchRoleUsers = useCallback(async () => {
    if (!id) return;

    const result = await getRoleUsers(id);
    setRoleUsers(result);
  }, [id]);

  // ------------------------------------------------------------
  // 获取系统全部权限
  // ------------------------------------------------------------

  const fetchPermissions = useCallback(async () => {
    setPermissionLoading(true);

    try {
      const firstPage = await getPermissions({
        pageIndex: 1,
        pageSize: PERMISSION_PAGE_SIZE
      });

      let allPermissions = [...firstPage.Items];

      if (firstPage.TotalPages > 1) {
        const requests = Array.from(
          { length: firstPage.TotalPages - 1 },
          (_, index) =>
            getPermissions({
              pageIndex: index + 2,
              pageSize: PERMISSION_PAGE_SIZE
            })
        );

        const results = await Promise.all(requests);

        results.forEach((result) => {
          allPermissions = allPermissions.concat(result.Items);
        });
      }

      setPermissions(allPermissions);
    } finally {
      setPermissionLoading(false);
    }
  }, []);

  // ------------------------------------------------------------
  // 获取系统全部用户
  // ------------------------------------------------------------

  const fetchUsers = useCallback(async () => {
    setUserLoading(true);

    try {
      const firstPage = await getUsers({
        pageIndex: 1,
        pageSize: USER_PAGE_SIZE
      });

      let allUsers = [...firstPage.Items];

      if (firstPage.TotalPages > 1) {
        const requests = Array.from(
          { length: firstPage.TotalPages - 1 },
          (_, index) =>
            getUsers({
              pageIndex: index + 2,
              pageSize: USER_PAGE_SIZE
            })
        );

        const results = await Promise.all(requests);

        results.forEach((result) => {
          allUsers = allUsers.concat(result.Items);
        });
      }

      setUsers(allUsers);
    } finally {
      setUserLoading(false);
    }
  }, []);

  // ------------------------------------------------------------
  // 初始化
  // ------------------------------------------------------------

  const fetchDetail = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      await Promise.all([
        fetchRole(),
        fetchRolePermissions(),
        fetchRoleUsers(),
        fetchPermissions(),
        fetchUsers()
      ]);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [
    id,
    fetchRole,
    fetchRolePermissions,
    fetchRoleUsers,
    fetchPermissions,
    fetchUsers
  ]);

  useEffect(() => {
    void fetchDetail();
  }, [fetchDetail]);

  // ------------------------------------------------------------
  // 修改角色基本信息
  // ------------------------------------------------------------

  const handleSaveInfo = async (values: RoleInfoForm) => {
    if (!id) return;

    setInfoSubmitting(true);

    try {
      await updateRole(id, {
        Name: values.Name.trim(),
        Description: values.Description?.trim() || ""
      });

      message.success("角色信息修改成功");

      await fetchRole();
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setInfoSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 分配权限
  // ------------------------------------------------------------

  const handleAssignPermissions = async (selectedPermissionIds: number[]) => {
    if (!id) return;

    setPermissionSubmitting(true);

    try {
      const currentPermissionIds = rolePermissions.map((item) => item.Id);

      const permissionIds = Array.from(
        new Set([...currentPermissionIds, ...selectedPermissionIds])
      );

      await updateRolePermissions(id, {
        PermissionIds: permissionIds
      });

      await fetchRolePermissions();

      message.success("权限分配成功");
    } catch (error) {
      message.error(getErrorMessage(error));
      throw error;
    } finally {
      setPermissionSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 移除权限
  // ------------------------------------------------------------

  const handleRemovePermission = async (permissionId: number) => {
    if (!id) return;

    setPermissionSubmitting(true);

    try {
      const permissionIds = rolePermissions
        .filter((item) => item.Id !== permissionId)
        .map((item) => item.Id);

      await updateRolePermissions(id, {
        PermissionIds: permissionIds
      });

      await fetchRolePermissions();

      message.success("权限移除成功");
    } catch (error) {
      message.error(getErrorMessage(error));
      throw error;
    } finally {
      setPermissionSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 分配用户
  // ------------------------------------------------------------

  const handleAssignUsers = async (selectedUserIds: string[]) => {
    if (!id) return;

    setUserSubmitting(true);

    try {
      const currentUserIds = roleUsers.map((item) => item.Id);

      const userIds = Array.from(
        new Set([...currentUserIds, ...selectedUserIds])
      );

      await updateRoleUsers(id, {
        UserIds: userIds
      });

      await fetchRoleUsers();

      message.success("用户分配成功");
    } catch (error) {
      message.error(getErrorMessage(error));
      throw error;
    } finally {
      setUserSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 移除用户
  // ------------------------------------------------------------

  const handleRemoveUser = async (userId: string) => {
    if (!id) return;

    setUserSubmitting(true);

    try {
      const userIds = roleUsers
        .filter((item) => item.Id !== userId)
        .map((item) => item.Id);

      await updateRoleUsers(id, {
        UserIds: userIds
      });

      await fetchRoleUsers();

      message.success("用户移除成功");
    } catch (error) {
      message.error(getErrorMessage(error));
      throw error;
    } finally {
      setUserSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 页面参数校验
  // ------------------------------------------------------------

  if (!id) {
    return (
      <Alert
        type="error"
        showIcon
        message="参数错误"
        description="缺少角色 ID"
      />
    );
  }

  // ------------------------------------------------------------
  // Loading
  // ------------------------------------------------------------

  if (loading) {
    return (
      <Card variant="borderless">
        <div
          style={{
            minHeight: 300,
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <Spin size="large" />
        </div>
      </Card>
    );
  }

  // ------------------------------------------------------------
  // 角色不存在
  // ------------------------------------------------------------

  if (!role) {
    return (
      <Alert
        type="error"
        showIcon
        message="角色不存在"
        action={
          <Button onClick={() => navigate("/system/roles")}>
            返回角色列表
          </Button>
        }
      />
    );
  }

  const isSystemRole = role.Name?.toLowerCase() === "admin";

  // ------------------------------------------------------------
  // Tab 配置
  // ------------------------------------------------------------

  const tabItems = [
    {
      key: "basic",
      label: (
        <Space>
          <SafetyOutlined />
          基本信息
        </Space>
      ),
      children: (
        <RoleBasicInfo
          name={role.Name}
          description={role.Description}
          isSystemRole={isSystemRole}
          submitting={infoSubmitting}
          onSave={handleSaveInfo}
        />
      )
    },
    {
      key: "permissions",
      label: (
        <Space>
          <AppstoreOutlined />
          权限维护
          <Tag>{rolePermissions.length}</Tag>
        </Space>
      ),
      children: (
        <RolePermissionSection
          permissions={permissions}
          rolePermissions={rolePermissions}
          loading={permissionLoading}
          submitting={permissionSubmitting}
          onAssign={handleAssignPermissions}
          onRemove={handleRemovePermission}
        />
      )
    },
    {
      key: "users",
      label: (
        <Space>
          <IdcardOutlined />
          用户维护
          <Tag>{roleUsers.length}</Tag>
        </Space>
      ),
      children: (
        <RoleUserSection
          users={users}
          roleUsers={roleUsers}
          loading={userLoading}
          submitting={userSubmitting}
          onAssign={handleAssignUsers}
          onRemove={handleRemoveUser}
        />
      )
    }
  ];

  // ------------------------------------------------------------
  // 页面
  // ------------------------------------------------------------

  return (
    <DetailPageLayout
      title="角色详情"
      description="查看和维护角色信息、权限及用户"
      icon={<SafetyOutlined />}
      onBack={() => navigate("/system/roles")}
      tabs={tabItems}
      summary={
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
                  {role.Name}
                </Title>

                {isSystemRole ? (
                  <Tag color="gold">系统管理员</Tag>
                ) : (
                  <Tag color="blue">业务角色</Tag>
                )}
              </Space>

              <div style={{ marginTop: 8 }}>
                <Space size={6}>
                  <IdcardOutlined style={{ color: "#8c8c8c" }} />
                  <Text type="secondary">角色 ID：</Text>
                  <Text copyable type="secondary">
                    {role.Id}
                  </Text>
                </Space>
              </div>

              <div style={{ marginTop: 6 }}>
                <Space size={6}>
                  <Text type="secondary">角色描述：</Text>
                  <Text>{role.Description || "-"}</Text>
                </Space>
              </div>
            </div>
          </Space>

          <Space size={12}>
            <div
              style={{
                minWidth: 110,
                padding: "12px 20px",
                textAlign: "center",
                background: "#fafafa",
                borderRadius: 8
              }}
            >
              <LockOutlined style={{ fontSize: 22, color: "#1677ff" }} />

              <Title level={4} style={{ margin: "4px 0" }}>
                {rolePermissions.length}
              </Title>

              <Text type="secondary">已分配权限</Text>
            </div>

            <div
              style={{
                minWidth: 110,
                padding: "12px 20px",
                textAlign: "center",
                background: "#fafafa",
                borderRadius: 8
              }}
            >
              <IdcardOutlined style={{ fontSize: 22, color: "#1677ff" }} />

              <Title level={4} style={{ margin: "4px 0" }}>
                {roleUsers.length}
              </Title>

              <Text type="secondary">已分配用户</Text>
            </div>
          </Space>
        </div>
      }
    />
  );
}
