import axios from "axios";

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (typeof data === "string") {
      return data;
    }

    if (data && typeof data === "object") {
      const response = data as {
        Message?: string;
        message?: string;
      };

      return response.Message || response.message || "请求失败";
    }

    if (!error.response) {
      return "网络连接失败，请检查服务器状态";
    }
  }

  return "操作失败，请稍后重试";
}
