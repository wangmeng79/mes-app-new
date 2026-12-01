import { lazy, Suspense } from "react";

import { ConfigProvider, Card, Typography, Spin } from "antd";
import zhCN from "antd/locale/zh_CN";

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation
} from "react-router-dom";

import { MainLayout } from "./layouts/MainLayout";
import { AuthGuard } from "./auth/guard/auth-guard";
import { AuthProvider } from "./auth/context/auth-provider";

// ----------------------------------------------------------------------
// 路由页面懒加载
// ----------------------------------------------------------------------

// 登录
const SignInPage = lazy(() => import("src/pages/auth/SigninPage"));

// 人员管理
const UserManagement = lazy(
  () => import("./pages/dashboard/user/UserManagement")
);

const UserDetail = lazy(() => import("./pages/dashboard/user/UserDetail"));

// 角色管理
const RoleManagement = lazy(
  () => import("./pages/dashboard/role/RoleManagement")
);

const RoleDetail = lazy(() => import("./pages/dashboard/role/RoleDetail"));

// 权限管理
const PermissionManagement = lazy(
  () => import("./pages/dashboard/permission/PermissionManagement")
);

const PermissionDetail = lazy(
  () => import("./pages/dashboard/permission/PermissionDetail")
);

// 审计日志
const AuditLogManagement = lazy(
  () => import("./pages/dashboard/auditLog/AuditLogManagement")
);

// 交易订单
const TransactionOrderManagement = lazy(
  () => import("./pages/dashboard/transactionOrder/TransactionOrderManagement")
);

// 序列号
const SerialNumberManagement = lazy(
  () => import("./pages/dashboard/serial-number/SerialNumberManagement")
);

// 员工
const EmployeeManagement = lazy(
  () => import("./pages/dashboard/employee/EmployeeManagement")
);

// 库位
const LocationManagement = lazy(
  () => import("./pages/dashboard/location/LocationManagement")
);

// 标签
const LabelManagement = lazy(
  () => import("./pages/dashboard/label/label-management")
);

// ----------------------------------------------------------------------

const { Text } = Typography;

// 页面加载动画
function PageLoading() {
  return (
    <div
      style={{
        minHeight: 300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}
    >
      <Spin size="large" tip="页面加载中..." />
    </div>
  );
}

// 页面加载错误或不存在时的占位页面
interface PagePlaceholderProps {
  title: string;
}

function PagePlaceholder({ title }: PagePlaceholderProps) {
  const { pathname } = useLocation();

  return (
    <Card title={title} bordered={false}>
      <Text>
        当前路由路径：
        <Text code>{pathname}</Text>
      </Text>
    </Card>
  );
}

// ----------------------------------------------------------------------

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<PageLoading />}>
            <Routes>
              {/* 登录 */}
              <Route path="/auth/sign-in" element={<SignInPage />} />

              <Route element={<AuthGuard />}>
                <Route path="/" element={<MainLayout />}>
                  {/* 默认首页 */}
                  <Route index element={<Navigate to="/home" replace />} />

                  {/* 基础资料 */}
                  <Route path="locations" element={<LocationManagement />} />

                  <Route path="employee" element={<EmployeeManagement />} />

                  <Route path="label" element={<LabelManagement />} />

                  {/* 事件管理 */}
                  <Route
                    path="events/local"
                    element={<PagePlaceholder title="本地事件" />}
                  />

                  <Route
                    path="events/others"
                    element={<PagePlaceholder title="其他事件" />}
                  />

                  {/* 序列号 */}
                  <Route
                    path="serial-number"
                    element={<SerialNumberManagement />}
                  />

                  {/* 历史记录 */}
                  <Route
                    path="history"
                    element={<PagePlaceholder title="历史记录" />}
                  />

                  {/* 系统管理 */}
                  <Route path="system/users" element={<UserManagement />} />

                  <Route path="system/users/:id" element={<UserDetail />} />

                  <Route path="system/roles" element={<RoleManagement />} />

                  <Route path="system/roles/:id" element={<RoleDetail />} />

                  <Route
                    path="system/permissions"
                    element={<PermissionManagement />}
                  />

                  <Route
                    path="system/permissions/:id"
                    element={<PermissionDetail />}
                  />

                  <Route
                    path="system/audit-logs"
                    element={<AuditLogManagement />}
                  />

                  {/* 库存管理 */}
                  <Route
                    path="inventory/transaction-orders"
                    element={<TransactionOrderManagement />}
                  />

                  {/* 404 */}
                  <Route
                    path="*"
                    element={<PagePlaceholder title="404 - 页面未找到" />}
                  />
                </Route>
              </Route>
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
