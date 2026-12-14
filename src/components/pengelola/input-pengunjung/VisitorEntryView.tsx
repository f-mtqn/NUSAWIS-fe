"use client";

import { useState, type FormEvent } from "react";
import CrowdStatusCard from "./CrowdStatusCard";
import EntryFormCard from "./EntryFormCard";
import VisitorLogCard from "./VisitorLogCard";
import { validateVisitorCount, VISITOR_LOG_PAGE_SIZE } from "@/lib/pengelola";
import type {
  CrowdRule,
  CrowdSnapshot,
  ManagedDestination,
  VisitorEntryResult,
  VisitorEntryType,
  VisitorLogEntry,
  VisitorLogResult,
} from "@/types/pengelola";
import { formatNumber, formatTimeWib } from "@/utils/format";

/**
 * Halaman Input Pengunjung interaktif. Baris baru langsung ditambahkan ke state
 * (optimistic append) setelah Server Action mengonfirmasi data tersimpan.
 */
export default function VisitorEntryView({
  destination,
  initialLog,
  initialCrowd,
  rule,
  record,
}: {
  destination: ManagedDestination;
  initialLog: VisitorLogResult;
  initialCrowd: CrowdSnapshot;
  rule?: CrowdRule;
  record: (request: { destinationId: string; type: VisitorEntryType; count: number }) => Promise<VisitorEntryResult>;
}) {
  const [entries, setEntries] = useState<VisitorLogEntry[]>(initialLog.items);
  const [totals, setTotals] = useState(initialLog.totals);
  const [crowd, setCrowd] = useState<CrowdSnapshot>(initialCrowd);
  const [page, setPage] = useState(1);
  const [type, setType] = useState<VisitorEntryType>("MASUK");
  const [count, setCount] = useState("1");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const totalPages = Math.max(1, Math.ceil(entries.length / VISITOR_LOG_PAGE_SIZE));

  const changeType = (next: VisitorEntryType) => {
    setType(next);
    setError("");
    setFeedback("");
  };

  const changeCount = (value: string) => {
    setCount(value);
    setError("");
    setFeedback("");
  };

  const step = (delta: number) => {
    const current = Number.parseInt(count, 10);
    const base = Number.isFinite(current) ? current : 1;
    setCount(String(Math.min(10_000, Math.max(1, base + delta))));
    setError("");
    setFeedback("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = Number.parseInt(count, 10);
    const validation = validateVisitorCount({ type, count: value, inside: totals.inside });
    if (validation) {
      setError(validation);
      setFeedback("");
      return;
    }

    setSaving(true);
    setError("");
    setFeedback("");
    try {
      const result = await record({ destinationId: destination.id, type, count: value });
      if (!result.ok) {
        setError(result.message);
        return;
      }

      setEntries((currentEntries) => [result.entry, ...currentEntries]);
      setTotals(result.totals);
      setCrowd(result.crowd);
      setPage(1);
      setCount("1");
      setFeedback(
        `${formatNumber(result.entry.count)} pengunjung ${
          result.entry.type === "MASUK" ? "masuk" : "keluar"
        } dicatat pukul ${formatTimeWib(result.entry.at)} WIB.`
      );
    } catch {
      setError("Pencatatan gagal disimpan. Periksa koneksi lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <EntryFormCard
          type={type}
          count={count}
          onTypeChange={changeType}
          onCountChange={changeCount}
          onStep={step}
          onSubmit={submit}
          saving={saving}
          error={error || undefined}
          feedback={feedback || undefined}
        />
        <CrowdStatusCard crowd={crowd} rule={rule} />
      </div>

      <VisitorLogCard
        entries={entries}
        totals={totals}
        date={initialLog.date}
        page={page}
        pageSize={VISITOR_LOG_PAGE_SIZE}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
