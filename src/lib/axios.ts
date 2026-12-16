import axios from "axios";

import type { AxiosError, InternalAxiosRequestConfig } from "axios";

// ----------------------------------------------------------------------

export const ACCESS_TOKEN_KEY = "access_token";

const API_PREFIX = "/api";

export const endpoints = {
  auth: {
    login: "/token",
    me: "/api/account/me",
    logout: "/api/Account/Logout",
    changePassword: "/api/Account/ChangePassword"
  },

  organizations: {
    root: "/api/organization"
  },
  users: {
    root: `${API_PREFIX}/users`,
    detail: (id: string) => `${API_PREFIX}/users/${id}`,
    roles: (id: string) => `${API_PREFIX}/users/${id}/roles`
  },

  roles: {
    root: "/api/Roles",
    detail: (id: string) => `/api/Roles/${id}`,
    permissions: (id: string) => `/api/Roles/${id}/Permissions`,
    users: (id: string) => `/api/Roles/${id}/users`
  },

  permissions: {
    root: `${API_PREFIX}/Permissions`,
    tree: `${API_PREFIX}/Permissions/Tree`,
    detail: (id: number) => `${API_PREFIX}/Permissions/${id}`,
    roles: (id: number) => `${API_PREFIX}/Permissions/${id}/Roles`
  },
  auditLogs: {
    root: "/api/audit-logs",
    detail: (id: number) => `/api/audit-logs/${id}`
  },
  transactionOrders: {
    root: "/api/TransactionOrder",
    detail: (id: number) => `/api/TransactionOrder/${id}`
  },
  serialNumbers: {
    paged: "/api/SerialNumber/Paged"
  },
  employees: {
    root: "/api/employee",
    detail: (id: number) => `/api/Employee/${id}`
  },
  locations: {
    root: "/api/location",
    detail: (id: number) => `/api/location/${id}`
  },
  labels: {
    root: "/api/labels",
    detail: (id: number) => `/api/labels/${id}`
  },

  inventoryCountings: {
    root: "/api/InventoryCounting",
    detail: (id: number) => `/api/InventoryCounting/${id}`,
    approve: (id: number) => `/api/InventoryCounting/${id}/approve`
  },
  workSheets: {
    root: "/api/worksheet",
    summary: "/api/worksheet/summary"
  },
  pickingOrders: {
    root: "/api/PickingOrder",
    detail: (id: number) => `/api/PickingOrder/${id}`
  }
};

// ----------------------------------------------------------------------

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json"
  }
});

// ----------------------------------------------------------------------
// Request interceptor
// ----------------------------------------------------------------------

instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ----------------------------------------------------------------------
// Response interceptor
// ----------------------------------------------------------------------

instance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url;

    if (status === 401) {
      // 登录接口认证失败不进行跳转
      const isLoginRequest = requestUrl === endpoints.auth.login;

      if (!isLoginRequest) {
        sessionStorage.removeItem(ACCESS_TOKEN_KEY);

        // 避免登录页面重复跳转
        if (window.location.pathname !== "/auth/sign-in") {
          window.location.replace("/auth/sign-in");
        }
      }
    }

    return Promise.reject(error);
  }
);

// ----------------------------------------------------------------------

export default instance;
