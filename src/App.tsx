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

import { MainLayout } from "./layouts/main-layout";
import { AuthGuard } from "./auth/guard/auth-guard";
import { AuthProvider } from "./auth/context/auth-provider";
import ChangePasswordPage from "./pages/profile/change-password";
import AssemblyOrderManagement from "./pages/dashboard/assembly-order/assembly-order-management";
import PickingOrderManagement from "./pages/picking-order/picking-order-management";

// ======================================================
// 路由懒加载
// ======================================================

// 工作台
const HomePage = lazy(() => import("./pages/dashboard/home-page"));

// 登录
const SignInPage = lazy(() => import("src/pages/auth/SigninPage"));

// 基础资料
const EmployeeManagement = lazy(
  () => import("./pages/dashboard/employee/employee-management")
);

const LabelManagement = lazy(
  () => import("./pages/dashboard/label/label-management")
);

const LocationManagement = lazy(
  () => import("./pages/dashboard/location/location-management")
);

// 仓储管理
const InventoryCountingManagement = lazy(
  () =>
    import("src/pages/dashboard/inventory-counting/inventory-counting-management")
);

const SerialNumberManagement = lazy(
  () => import("./pages/dashboard/serial-number/serial-number-management")
);

const TransactionOrderManagement = lazy(
  () =>
    import("./pages/dashboard/transaction-order/transaction-order-management")
);

const LocationInventoryManagement = lazy(
  () =>
    import("./pages/dashboard/location-inventory/location-inventory-management")
);

// 生产管理
const WorkSheetManagement = lazy(
  () => import("./pages/dashboard/work-sheet/work-sheet-management")
);

const WorkSheetSummary = lazy(
  () => import("./pages/dashboard/work-sheet/work-sheet-summary")
);

// 系统管理
const UserManagement = lazy(
  () => import("./pages/dashboard/user/user-management")
);

const UserDetail = lazy(() => import("./pages/dashboard/user/user-detail"));

const RoleManagement = lazy(
  () => import("./pages/dashboard/role/role-management")
);

const RoleDetail = lazy(() => import("./pages/dashboard/role/role-detail"));

const PermissionManagement = lazy(
  () => import("./pages/dashboard/permission/permission-management")
);

const PermissionDetail = lazy(
  () => import("./pages/dashboard/permission/permission-detail")
);

const AuditLogManagement = lazy(
  () => import("./pages/dashboard/audit-log/audit-log-management")
);

// ======================================================
// 页面加载
// ======================================================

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

// ======================================================
// 404
// ======================================================

function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <Card title="404 - 页面未找到">
      <Typography.Text>
        当前访问路径：
        <Typography.Text code>{pathname}</Typography.Text>
      </Typography.Text>
    </Card>
  );
}

// ======================================================
// App
// ======================================================

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<PageLoading />}>
            <Routes>
              {/* 登录 */}
              <Route path="/auth/sign-in" element={<SignInPage />} />

              {/* 需要登录的页面 */}
              <Route element={<AuthGuard />}>
                <Route path="/" element={<MainLayout />}>
                  {/* 默认跳转 */}
                  <Route index element={<Navigate to="/home" replace />} />

                  {/* 工作台 */}
                  <Route path="home" element={<HomePage />} />

                  <Route
                    path="/change-password"
                    element={<ChangePasswordPage />}
                  />

                  {/* ================= 基础资料 ================= */}

                  <Route path="basic">
                    <Route path="employees" element={<EmployeeManagement />} />

                    <Route path="labels" element={<LabelManagement />} />

                    <Route path="locations" element={<LocationManagement />} />
                  </Route>

                  {/* ================= 仓储管理 ================= */}

                  <Route path="warehouse">
                    <Route
                      path="inventory-counting"
                      element={<InventoryCountingManagement />}
                    />

                    <Route
                      path="serial-numbers"
                      element={<SerialNumberManagement />}
                    />

                    <Route
                      path="transaction-orders"
                      element={<TransactionOrderManagement />}
                    />
                    <Route
                      path="location-inventory"
                      element={<LocationInventoryManagement />}
                    />

                    <Route
                      path="picking-orders"
                      element={<PickingOrderManagement />}
                    />
                  </Route>

                  {/* ================= 生产管理 ================= */}

                  <Route path="production">
                    <Route
                      path="assembly-orders"
                      element={<AssemblyOrderManagement />}
                    />
                    <Route
                      path="work-sheets"
                      element={<WorkSheetManagement />}
                    />

                    <Route
                      path="work-sheet-summary"
                      element={<WorkSheetSummary />}
                    />
                  </Route>

                  {/* ================= 系统管理 ================= */}

                  <Route path="system">
                    <Route path="users" element={<UserManagement />} />

                    <Route path="users/:id" element={<UserDetail />} />

                    <Route path="roles" element={<RoleManagement />} />

                    <Route path="roles/:id" element={<RoleDetail />} />

                    <Route
                      path="permissions"
                      element={<PermissionManagement />}
                    />

                    <Route
                      path="permissions/:id"
                      element={<PermissionDetail />}
                    />

                    <Route path="audit-logs" element={<AuditLogManagement />} />
                  </Route>

                  {/* 旧路由兼容 */}
                  <Route
                    path="employee"
                    element={<Navigate to="/basic/employees" replace />}
                  />

                  <Route
                    path="label"
                    element={<Navigate to="/basic/labels" replace />}
                  />

                  <Route
                    path="locations"
                    element={<Navigate to="/basic/locations" replace />}
                  />

                  <Route
                    path="inventory-counting"
                    element={
                      <Navigate to="/warehouse/inventory-counting" replace />
                    }
                  />

                  <Route
                    path="serial-number"
                    element={
                      <Navigate to="/warehouse/serial-numbers" replace />
                    }
                  />

                  <Route
                    path="inventory/transaction-orders"
                    element={
                      <Navigate to="/warehouse/transaction-orders" replace />
                    }
                  />

                  <Route
                    path="work-sheets"
                    element={<Navigate to="/production/work-sheets" replace />}
                  />

                  <Route
                    path="work-sheet-summary"
                    element={
                      <Navigate to="/production/work-sheet-summary" replace />
                    }
                  />

                  {/* 404 */}
                  <Route path="*" element={<NotFoundPage />} />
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
