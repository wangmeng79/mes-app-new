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
  ApartmentOutlined,
  IdcardOutlined,
  ShopOutlined,
  UserOutlined
} from "@ant-design/icons";

import {
  getUser,
  getUserRoles,
  updateUser,
  updateUserRoles,
  getUserOrganizations,
  updateUserOrganizations,
  getUserSuppliers,
  updateUserSuppliers
} from "src/api/user";

import { getRoles } from "src/api/role";
import { getOrganizations } from "src/api/organization";

import type {
  IUserDetail,
  IUserRole,
  IUserOrganization,
  IUserSupplier
} from "src/types/user";

import type { IRoleItem } from "src/types/role";
import type { Organization } from "src/types/organization";

import { getErrorMessage } from "src/lib/error";

import UserBasicInfo from "src/components/user/detail/user-basic-info";
import type { UserInfoForm } from "src/components/user/detail/user-basic-info";

import UserRoleSection from "src/components/user/detail/user-role-section";

import UserOrganizationSection from "src/components/user/detail/user-organization-section";

import UserSupplierSection from "src/components/user/detail/user-supplier-section";
import type { SupplierForm } from "src/components/user/detail/user-supplier-section";
import DetailPageLayout from "src/layouts/detail-page-layout";

const { Text, Title } = Typography;

export default function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // ------------------------------------------------------------
  // 用户基本信息
  // ------------------------------------------------------------

  const [user, setUser] = useState<IUserDetail>();

  // ------------------------------------------------------------
  // 角色
  // ------------------------------------------------------------

  const [roles, setRoles] = useState<IRoleItem[]>([]);
  const [userRoles, setUserRoles] = useState<IUserRole[]>([]);

  // ------------------------------------------------------------
  // 组织
  // ------------------------------------------------------------

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [userOrganizations, setUserOrganizations] = useState<
    IUserOrganization[]
  >([]);

  // ------------------------------------------------------------
  // 供应商
  // ------------------------------------------------------------

  const [userSuppliers, setUserSuppliers] = useState<IUserSupplier[]>([]);

  // ------------------------------------------------------------
  // Loading
  // ------------------------------------------------------------

  const [loading, setLoading] = useState(true);
  const [roleLoading, setRoleLoading] = useState(false);
  const [organizationLoading, setOrganizationLoading] = useState(false);
  const [supplierLoading, setSupplierLoading] = useState(false);

  // ------------------------------------------------------------
  // Submitting
  // ------------------------------------------------------------

  const [infoSubmitting, setInfoSubmitting] = useState(false);
  const [roleSubmitting, setRoleSubmitting] = useState(false);
  const [organizationSubmitting, setOrganizationSubmitting] = useState(false);
  const [supplierSubmitting, setSupplierSubmitting] = useState(false);

  // ------------------------------------------------------------
  // 加载用户基本信息
  // ------------------------------------------------------------

  const fetchUser = useCallback(async () => {
    if (!id) return;

    const result = await getUser(id);
    setUser(result);
  }, [id]);

  // ------------------------------------------------------------
  // 加载角色
  // ------------------------------------------------------------

  const fetchRoles = useCallback(async () => {
    if (!id) return;

    setRoleLoading(true);

    try {
      const [userRoleResult, roleResult] = await Promise.all([
        getUserRoles(id),
        getRoles({
          pageIndex: 1,
          pageSize: 1000
        })
      ]);

      setUserRoles(userRoleResult);
      setRoles(roleResult.Items || []);
    } finally {
      setRoleLoading(false);
    }
  }, [id]);

  // ------------------------------------------------------------
  // 加载组织
  // ------------------------------------------------------------

  const fetchOrganizations = useCallback(async () => {
    if (!id) return;

    setOrganizationLoading(true);

    try {
      const [userOrganizationResult, organizationResult] = await Promise.all([
        getUserOrganizations(id),
        getOrganizations()
      ]);

      setUserOrganizations(userOrganizationResult);
      setOrganizations(organizationResult.Organizations || []);
    } finally {
      setOrganizationLoading(false);
    }
  }, [id]);

  // ------------------------------------------------------------
  // 加载供应商
  // ------------------------------------------------------------

  const fetchSuppliers = useCallback(async () => {
    if (!id) return;

    setSupplierLoading(true);

    try {
      const result = await getUserSuppliers(id);
      setUserSuppliers(result);
    } finally {
      setSupplierLoading(false);
    }
  }, [id]);

  // ------------------------------------------------------------
  // 加载全部详情
  // ------------------------------------------------------------

  const fetchDetail = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      await Promise.all([
        fetchUser(),
        fetchRoles(),
        fetchOrganizations(),
        fetchSuppliers()
      ]);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [id, fetchUser, fetchRoles, fetchOrganizations, fetchSuppliers]);

  useEffect(() => {
    void fetchDetail();
  }, [fetchDetail]);

  // ------------------------------------------------------------
  // 更新用户基本信息
  // ------------------------------------------------------------

  const handleSaveInfo = async (values: UserInfoForm) => {
    if (!id) return;

    setInfoSubmitting(true);

    try {
      await updateUser(id, {
        UserName: values.UserName,
        DisplayName: values.DisplayName
      });

      message.success("用户信息修改成功");

      await fetchUser();
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setInfoSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 分配角色
  // ------------------------------------------------------------

  const handleAssignRoles = async (roleIds: string[]) => {
    if (!id) return;

    setRoleSubmitting(true);

    try {
      // 合并当前已分配角色，避免覆盖已有角色
      const currentRoleIds = userRoles.map((item) => item.Id);

      const mergedRoleIds = Array.from(
        new Set([...currentRoleIds, ...roleIds])
      );

      await updateUserRoles(id, {
        RoleIds: mergedRoleIds
      });

      message.success("角色分配成功");

      const result = await getUserRoles(id);
      setUserRoles(result);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setRoleSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 移除角色
  // ------------------------------------------------------------

  const handleRemoveRole = async (roleId: string) => {
    if (!id) return;

    setRoleSubmitting(true);

    try {
      const roleIds = userRoles
        .filter((item) => item.Id !== roleId)
        .map((item) => item.Id);

      await updateUserRoles(id, {
        RoleIds: roleIds
      });

      message.success("角色移除成功");

      const result = await getUserRoles(id);
      setUserRoles(result);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setRoleSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 保存用户组织
  // ------------------------------------------------------------

  const handleSaveOrganizations = async (organizationIds: number[]) => {
    if (!id) return;

    setOrganizationSubmitting(true);

    try {
      await updateUserOrganizations(id, {
        OrganizationIds: organizationIds
      });

      message.success("用户组织保存成功");

      const result = await getUserOrganizations(id);
      setUserOrganizations(result);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setOrganizationSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 移除用户组织
  // ------------------------------------------------------------

  const handleRemoveOrganization = async (organization: IUserOrganization) => {
    if (!id) return;

    setOrganizationSubmitting(true);

    try {
      const organizationIds = userOrganizations
        .filter((item) => item.Id !== organization.Id)
        .map((item) => item.Id);

      await updateUserOrganizations(id, {
        OrganizationIds: organizationIds
      });

      message.success("组织移除成功");

      const result = await getUserOrganizations(id);
      setUserOrganizations(result);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setOrganizationSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 添加供应商
  // ------------------------------------------------------------

  const handleAddSupplier = async (values: SupplierForm) => {
    if (!id) return;

    setSupplierSubmitting(true);

    try {
      const exists = userSuppliers.some(
        (item) =>
          item.OrgCode === values.OrgCode &&
          item.SupplierCode === values.SupplierCode
      );

      if (exists) {
        message.warning("该供应商已经分配给当前用户");
        return;
      }

      const suppliers = [
        ...userSuppliers.map((item) => ({
          OrgCode: item.OrgCode,
          SupplierCode: item.SupplierCode
        })),
        {
          OrgCode: values.OrgCode,
          SupplierCode: values.SupplierCode
        }
      ];

      await updateUserSuppliers(id, {
        Suppliers: suppliers
      });

      message.success("供应商添加成功");

      const result = await getUserSuppliers(id);
      setUserSuppliers(result);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setSupplierSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 移除供应商
  // ------------------------------------------------------------

  const handleRemoveSupplier = async (supplier: IUserSupplier) => {
    if (!id) return;

    setSupplierSubmitting(true);

    try {
      const suppliers = userSuppliers
        .filter(
          (item) =>
            !(
              item.OrgCode === supplier.OrgCode &&
              item.SupplierCode === supplier.SupplierCode
            )
        )
        .map((item) => ({
          OrgCode: item.OrgCode,
          SupplierCode: item.SupplierCode
        }));

      await updateUserSuppliers(id, {
        Suppliers: suppliers
      });

      message.success("供应商移除成功");

      const result = await getUserSuppliers(id);
      setUserSuppliers(result);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setSupplierSubmitting(false);
    }
  };

  // ------------------------------------------------------------
  // 页面
  // ------------------------------------------------------------

  if (!id) {
    return (
      <Alert
        type="error"
        showIcon
        message="参数错误"
        description="缺少用户 ID"
      />
    );
  }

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

  if (!user) {
    return (
      <Alert
        type="error"
        showIcon
        message="用户不存在"
        action={
          <Button onClick={() => navigate("/system/users")}>
            返回用户列表
          </Button>
        }
      />
    );
  }

  const tabItems = [
    {
      key: "basic",
      label: (
        <Space>
          <UserOutlined />
          基本信息
        </Space>
      ),
      children: (
        <UserBasicInfo
          userName={user.UserName || ""}
          displayName={user.DisplayName || ""}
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
          <IdcardOutlined />
          角色维护
        </Space>
      ),
      children: (
        <UserRoleSection
          userRoles={userRoles}
          roles={roles}
          loading={roleLoading}
          submitting={roleSubmitting}
          onAssign={handleAssignRoles}
          onRemove={handleRemoveRole}
        />
      )
    },
    {
      key: "organizations",
      label: (
        <Space>
          <ApartmentOutlined />
          组织维护
        </Space>
      ),
      children: (
        <UserOrganizationSection
          organizations={organizations}
          userOrganizations={userOrganizations}
          loading={organizationLoading}
          submitting={organizationSubmitting}
          onSave={handleSaveOrganizations}
          onRemove={handleRemoveOrganization}
        />
      )
    },
    {
      key: "suppliers",
      label: (
        <Space>
          <ShopOutlined />
          供应商维护
        </Space>
      ),
      children: (
        <UserSupplierSection
          userSuppliers={userSuppliers}
          loading={supplierLoading}
          submitting={supplierSubmitting}
          onAdd={handleAddSupplier}
          onRemove={handleRemoveSupplier}
        />
      )
    }
  ];

  return (
    <DetailPageLayout
      title="用户详情"
      description="查看和维护用户基本信息、角色、组织及供应商"
      icon={<UserOutlined />}
      onBack={() => navigate("/system/users")}
      tabs={tabItems}
      summary={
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
            <UserOutlined />
          </div>

          <div>
            <Space align="center" size={8}>
              <Title level={5} style={{ margin: 0 }}>
                {user.DisplayName || user.UserName}
              </Title>

              <Tag color="blue">系统用户</Tag>
            </Space>

            <div style={{ marginTop: 8 }}>
              <Space size={6}>
                <IdcardOutlined style={{ color: "#8c8c8c" }} />
                <Text type="secondary">用户名：</Text>
                <Text>{user.UserName}</Text>
              </Space>
            </div>

            <div style={{ marginTop: 6 }}>
              <Space size={6}>
                <Text type="secondary">用户 ID：</Text>
                <Text type="secondary" copyable>
                  {user.Id}
                </Text>
              </Space>
            </div>
          </div>
        </Space>
      }
    />
  );
}
