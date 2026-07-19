import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth";
import useAuthStore from "../stores/authStore";

export function useLogin() {
  return useMutation({
    mutationFn: (credentials) => authApi.login(credentials),
  });
}

export function useRegister() {
  return useMutation({ mutationFn: (data) => authApi.register(data) });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const { logout } = useAuthStore();
  return useMutation({
    mutationFn: () => logout(),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: (data) => authApi.forgotPassword(data) });
}

export function useResetPassword() {
  return useMutation({ mutationFn: (data) => authApi.resetPassword(data) });
}

export function useChangePassword() {
  return useMutation({ mutationFn: (data) => authApi.changePassword(data) });
}

export function useVerify2FA() {
  return useMutation({ mutationFn: (data) => authApi.verify2FA(data) });
}
