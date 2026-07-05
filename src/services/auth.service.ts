import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';
import type { AuthTokens, LoginRequest, RegisterRequest, User } from '../types';

// Matches backend LoginResponse
interface BackendLoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

// Matches backend UserProfileResponse
interface BackendUserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt: string;
}

export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthTokens> => {
    const { data } = await axiosInstance.post<BackendLoginResponse>(
      ENDPOINTS.AUTH.LOGIN,
      credentials,
    );
    return {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      expiresIn: data.expiresIn,
    };
  },

  register: async (payload: RegisterRequest): Promise<void> => {
    await axiosInstance.post(ENDPOINTS.AUTH.REGISTER, payload);
  },

  logout: async (refreshToken: string): Promise<void> => {
    await axiosInstance.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken });
  },

  getProfile: async (): Promise<User> => {
    const { data } = await axiosInstance.get<BackendUserProfile>(ENDPOINTS.AUTH.PROFILE);
    return {
      id: String(data.id),
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role as User['role'],
      createdAt: data.createdAt,
    };
  },
};
