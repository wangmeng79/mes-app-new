export interface LoginDto {
  userName: string;
  password: string;
}

export interface TokenResponseDto {
  access_token: string;
  token_type: string;
  expires_in: number;
  userName: string;
}

export interface AuthUserDto {
  id: string;
  userName: string;
  displayName?: string;
}

export interface ChangePasswordDto {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface AccountResponseDto {
  user: AuthUserDto;
}
