import { fetcher } from "@/services/api";
import type { LoginPayload, UserOut } from "@/types/auth";
import { AUTH_ENDPOINTS } from "./endpoints";

export async function login(payload: LoginPayload): Promise<UserOut> {
  return fetcher<UserOut>(AUTH_ENDPOINTS.login, {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuthRedirect: true,
  });
}
