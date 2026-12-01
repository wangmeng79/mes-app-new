import {  setSession } from "src/auth/context/utils";
import axios, { endpoints } from "src/lib/axios";

import type {
  AccountResponseDto,
  LoginDto,
  TokenResponseDto
} from "src/types/auth";

// 登录
export async function signIn(data: LoginDto) {
  const form = new URLSearchParams({
    grant_type: "password",
    username: data.userName,
    password: data.password
  });

  const res = await axios.post<TokenResponseDto>(endpoints.auth.login, form, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    }
  });

  const { access_token } = res.data;

  if (!access_token) {
    throw new Error("Access token not found in response");
  }

  setSession(access_token);

  return res.data;
}

// 获取当前用户
export function getCurrentUser() {
  return axios.get<AccountResponseDto>(endpoints.auth.me);
}
