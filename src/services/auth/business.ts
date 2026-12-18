import { ApiError, fetcher } from "@/services/api";
import type { BusinessSubmissionOut, BusinessSubmissionPayload } from "@/types/auth";
import { AUTH_ENDPOINTS } from "./endpoints";

export async function submitBusiness(
  payload: BusinessSubmissionPayload
): Promise<BusinessSubmissionOut> {
  return fetcher<BusinessSubmissionOut>(AUTH_ENDPOINTS.businesses, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getMyBusiness(): Promise<BusinessSubmissionOut | null> {
  try {
    return await fetcher<BusinessSubmissionOut>(AUTH_ENDPOINTS.myBusiness, {
      cache: "no-store",
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return null;
    }
    throw err;
  }
}
