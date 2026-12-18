import { ApiError, fetcher } from "@/services/api";
import type { ChangePasswordPayload, UpdateProfilePayload, UserOut } from "@/types/auth";
import { AUTH_ENDPOINTS } from "./endpoints";

export async function getMe(): Promise<UserOut | null> {
  try {
    return await fetcher<UserOut>(AUTH_ENDPOINTS.me, {
      cache: "no-store",
      skipAuthRedirect: true,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return null;
    }
    throw err;
  }
}

export async function updateMe(payload: UpdateProfilePayload): Promise<UserOut> {
  return fetcher<UserOut>(AUTH_ENDPOINTS.me, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function changePassword(
  payload: ChangePasswordPayload
): Promise<{ message: string }> {
  return fetcher<{ message: string }>(AUTH_ENDPOINTS.changePassword, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
