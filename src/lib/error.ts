import axios from "axios";

interface ErrorResponse {
  ModelState?: Record<string, unknown>;
  Message?: string;
  message?: string;
  error_description?: string;
}

export function getErrorMessage(
  error: unknown,
  fallback = "操作失败，请稍后重试"
): string {
  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  const data = error.response?.data;

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (data && typeof data === "object") {
    const response = data as ErrorResponse;

    if (response.ModelState) {
      const modelStateErrors = Object.values(response.ModelState)
        .flatMap((value) => (Array.isArray(value) ? value : [value]))
        .map(String)
        .filter(Boolean);

      if (modelStateErrors.length > 0) {
        return modelStateErrors[0];
      }
    }

    const message =
      response.Message ||
      response.message ||
      response.error_description;

    if (message) {
      return message;
    }
  }

  if (!error.response) {
    return "网络连接失败，请检查服务器状态";
  }

  return fallback === "操作失败，请稍后重试" ? "请求失败" : fallback;
}
