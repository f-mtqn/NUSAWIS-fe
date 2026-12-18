import { fetcher } from "@/services/api";
import { AUTH_ENDPOINTS } from "./endpoints";

export async function logout(): Promise<{ message: string }> {
  return fetcher<{ message: string }>(AUTH_ENDPOINTS.logout, {
    method: "POST",
    skipAuthRedirect: true,
  });
}
