import { fetcher } from "@/services/api";
import type { RegisterPayload, UserOut } from "@/types/auth";
import { AUTH_ENDPOINTS } from "./endpoints";

export async function register(payload: RegisterPayload): Promise<UserOut> {
  return fetcher<UserOut>(AUTH_ENDPOINTS.register, {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuthRedirect: true,
  });
}
