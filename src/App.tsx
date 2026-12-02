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

import WorkSheetManagement from "./pages/dashboard/work-sheet/work-sheet-management";
import WorkSheetSummary from "./pages/dashboard/work-sheet/work-sheet-summary";

// ----------------------------------------------------------------------
// 路由页面懒加载
// ----------------------------------------------------------------------

// 登录
const SignInPage = lazy(() => import("src/pages/auth/SigninPage"));

// 人员管理
const UserManagement = lazy(
  () => import("./pages/dashboard/user/user-management")
);

const UserDetail = lazy(() => import("./pages/dashboard/user/user-detail"));

// 角色管理
const RoleManagement = lazy(
  () => import("./pages/dashboard/role/role-management")
);

const RoleDetail = lazy(() => import("./pages/dashboard/role/role-detail"));

// 权限管理
const PermissionManagement = lazy(
  () => import("./pages/dashboard/permission/permission-management")
);

const PermissionDetail = lazy(
  () => import("./pages/dashboard/permission/permission-detail")
);

// 审计日志
const AuditLogManagement = lazy(
  () => import("./pages/dashboard/auditLog/audit-log-management")
);

// 交易订单
const TransactionOrderManagement = lazy(
  () =>
    import("./pages/dashboard/transactionOrder/transaction-order-management")
);

// 序列号
const SerialNumberManagement = lazy(
  () => import("./pages/dashboard/serial-number/serial-number-management")
);

// 员工
const EmployeeManagement = lazy(
  () => import("./pages/dashboard/employee/employee-management")
);

// 库位
const LocationManagement = lazy(
  () => import("./pages/dashboard/location/location-management")
);

// 标签
const LabelManagement = lazy(
  () => import("./pages/dashboard/label/label-management")
);

const InventoryCountingManagement = lazy(
  () =>
    import("src/pages/dashboard/inventory-counting/inventory-counting-management")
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

                  <Route
                    path="inventory-counting"
                    element={<InventoryCountingManagement />}
                  />

                  <Route path="work-sheets" element={<WorkSheetManagement />} />

                  <Route
                    path="work-sheet-summary"
                    element={<WorkSheetSummary />}
                  />

                  {/* 序列号 */}
                  <Route
                    path="serial-number"
                    element={<SerialNumberManagement />}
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
