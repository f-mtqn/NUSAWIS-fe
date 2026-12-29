import { BUSINESS_PAGE_SIZE, matchesBusinessStatus } from "@/lib/admin-business-verification";
import { apiGet, apiSend, countRows, getPage, orNull, slicePage, toOption } from "@/services/backend";
import type {
  BusinessDecisionInput,
  BusinessDestinationOption,
  BusinessStatusFilter,
  BusinessSubmissionDetail,
  BusinessSubmissionListItem,
  BusinessSubmissionListResult,
  BusinessSubmissionQuery,
  BusinessSubmissionStatus,
  ReferenceOption,
} from "@/types/admin";
import type { BackendBusinessReview, BackendManagedDetail, BackendManagedItem } from "@/types/backend";
import { getAllBusinesses } from "./accounts";
import { MANAGED_DESTINATIONS, getDestinationIndex, toDestinationOptions } from "./destinations";

const BUSINESSES = "/businesses";
const business = (id: string) => `${BUSINESSES}/${encodeURIComponent(id)}`;

type DestinationNames = Map<string, Pick<BackendManagedItem, "id" | "name">>;

const toItem = (b: BackendBusinessReview, destinations: DestinationNames): BusinessSubmissionListItem => ({
  id: b.id,
  businessName: b.name,
  category: toOption(b.category),
  owner: { id: b.owner.id, name: b.owner.name },
  destination: b.destination_id
    ? { id: b.destination_id, name: destinations.get(b.destination_id)?.name ?? "Destinasi lain" }
    : null,
  submittedAt: b.created_at,
  status: b.status,
  decidedAt: b.reviewed_at ?? undefined,
});

const namesFor = async (rows: BackendBusinessReview[]): Promise<DestinationNames> =>
  rows.some((b) => b.destination_id) ? getDestinationIndex(true) : new Map();

const contains = (text: string, search: string) => text.toLowerCase().includes(search.toLowerCase());

const toDetail = (b: BackendBusinessReview, destinations: DestinationNames): BusinessSubmissionDetail => ({
  ...toItem(b, destinations),
  description: b.description ?? "",
  address: b.address ?? "",
  phone: b.contact ?? "",
  owner: b.owner,
  decision:
    b.status === "PENDING"
      ? undefined
      : {
          status: b.status,
          decidedAt: b.reviewed_at ?? b.created_at,
          decidedBy: b.reviewer,
          reason: b.reject_reason ?? undefined,
        },
});

export async function getBusinessReviewPage(status: BusinessStatusFilter, page: number, pageSize = BUSINESS_PAGE_SIZE) {
  const [slice, PENDING, APPROVED, REJECTED] = await Promise.all([
    getPage<BackendBusinessReview>(BUSINESSES, { status: status === "ALL" ? undefined : status }, page, pageSize),
    countRows(BUSINESSES, { status: "PENDING" }),
    countRows(BUSINESSES, { status: "APPROVED" }),
    countRows(BUSINESSES, { status: "REJECTED" }),
  ]);
  const names = await namesFor(slice.items);
  return {
    ...slice,
    items: slice.items.map((b) => toDetail(b, names)),
    statusCounts: { ALL: PENDING + APPROVED + REJECTED, PENDING, APPROVED, REJECTED },
  };
}

export async function getBusinessSubmissions(query: BusinessSubmissionQuery = {}): Promise<BusinessSubmissionListResult> {
  const { search, destinationId, ownerId, status = "ALL", page = 1, pageSize = BUSINESS_PAGE_SIZE } = query;

  if (!search && !destinationId && !ownerId) {
    const result = await getBusinessReviewPage(status, page, pageSize);
    return { ...result, scopeTotal: result.statusCounts.ALL };
  }

  const all = await getAllBusinesses();
  const rows = all.filter(
    (b) =>
      (!search || contains(b.name, search) || contains(b.owner.name, search)) &&
      (!destinationId || b.destination_id === destinationId) &&
      (!ownerId || b.owner.id === ownerId)
  );
  const total = (s: BusinessSubmissionStatus) => rows.filter((b) => b.status === s).length;
  const slice = slicePage(rows.filter((b) => matchesBusinessStatus(b.status, status)), page, pageSize);
  const names = await namesFor(slice.items);
  const owner = ownerId ? all.find((b) => b.owner.id === ownerId)?.owner : undefined;
  return {
    ...slice,
    items: slice.items.map((b) => toItem(b, names)),
    statusCounts: { ALL: rows.length, PENDING: total("PENDING"), APPROVED: total("APPROVED"), REJECTED: total("REJECTED") },
    scopeTotal: all.length,
    owner: owner && { id: owner.id, name: owner.name },
  };
}

export async function getBusinessDestinationOptions(): Promise<BusinessDestinationOption[]> {
  const rows = (await getAllBusinesses()).filter((b) => b.destination_id);
  const names = await namesFor(rows);
  return rows
    .map((b) => ({ ...toItem(b, names).destination!, submissionCount: 1 }))
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

export async function getLinkableDestinations(): Promise<ReferenceOption[]> {
  const [destinations, businesses] = await Promise.all([getDestinationIndex(), getAllBusinesses()]);
  const taken = new Set(businesses.map((b) => b.destination_id));
  return toDestinationOptions([...destinations.values()].filter((d) => !taken.has(d.id))).sort((a, b) =>
    a.name.localeCompare(b.name, "id")
  );
}

export async function getBusinessSubmissionDetail(id: string): Promise<BusinessSubmissionDetail | null> {
  const b = await orNull(apiGet<BackendBusinessReview>(business(id)));
  if (!b) return null;
  const destination = b.destination_id
    ? await orNull(apiGet<BackendManagedDetail>(`${MANAGED_DESTINATIONS}/${b.destination_id}`))
    : null;
  return toDetail(b, new Map(destination ? [[destination.id, destination]] : []));
}

export async function decideBusinessSubmission(
  id: string,
  input: BusinessDecisionInput
): Promise<{ status: Exclude<BusinessSubmissionStatus, "PENDING"> }> {
  await apiSend(
    `${business(id)}/review`,
    "PATCH",
    input.decision === "APPROVED"
      ? { status: "APPROVED", ...(input.destinationId ? { destination_id: input.destinationId } : {}) }
      : { status: "REJECTED", reject_reason: input.reason }
  );
  return { status: input.decision };
}
