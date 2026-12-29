"use client";

import { useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import ListMeta, { NoNextPage } from "@/components/ui/ListMeta";
import TablePager from "@/components/ui/TablePager";
import { PRODUCT_LIMITS, PRODUCT_PAGE_SIZE } from "@/lib/pengusaha";
import type {
  BusinessProduct,
  BusinessProductInput,
  BusinessProductMutationResult,
  BusinessProfile,
  DeleteProductResult,
} from "@/types/pengusaha";
import DeleteProductDialog from "./DeleteProductDialog";
import ProductFormDialog from "./ProductFormDialog";
import ProductList from "./ProductList";

/** Halaman Produk/Jasa: CRUD lewat Server Action, daftar di state diperbarui dari jawabannya. */
export default function ProdukView({
  business,
  initial,
  add,
  update,
  remove,
}: {
  business: BusinessProfile;
  initial: BusinessProduct[];
  add: (input: BusinessProductInput) => Promise<BusinessProductMutationResult>;
  update: (request: { id: string; input: BusinessProductInput }) => Promise<BusinessProductMutationResult>;
  remove: (id: string) => Promise<DeleteProductResult>;
}) {
  const [items, setItems] = useState<BusinessProduct[]>(initial);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BusinessProduct | null>(null);
  const [formSession, setFormSession] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<BusinessProduct | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteFailure, setDeleteFailure] = useState("");
  const [feedback, setFeedback] = useState("");
  const [warning, setWarning] = useState("");
  const full = items.length >= PRODUCT_LIMITS.count;

  const totalPages = Math.max(1, Math.ceil(items.length / PRODUCT_PAGE_SIZE));
  const activePage = Math.min(page, totalPages);
  const pageItems = items.slice((activePage - 1) * PRODUCT_PAGE_SIZE, activePage * PRODUCT_PAGE_SIZE);

  const openAdd = () => {
    setEditing(null);
    setFormSession((session) => session + 1);
    setFormOpen(true);
  };

  const openEdit = (product: BusinessProduct) => {
    setEditing(product);
    setFormSession((session) => session + 1);
    setFormOpen(true);
  };

  const handleSaved = (product: BusinessProduct, photoProblem?: string) => {
    const next = editing ? items.map((item) => (item.id === product.id ? product : item)) : [...items, product];
    setItems(next);
    if (!editing) setPage(Math.ceil(next.length / PRODUCT_PAGE_SIZE));
    setFormOpen(false);
    setFeedback(editing ? `Perubahan ${product.name} tersimpan.` : `${product.name} ditambahkan.`);
    setWarning(photoProblem ? `Data ${product.name} tersimpan, tetapi fotonya gagal diunggah: ${photoProblem}` : "");
  };

  const handleDelete = async () => {
    const target = deleteTarget;
    if (!target) return;

    setDeleting(true);
    setDeleteFailure("");
    try {
      const result = await remove(target.id);
      if (!result.ok) {
        setDeleteFailure(result.message);
        return;
      }
      setItems((current) => current.filter((item) => item.id !== target.id));
      setDeleteTarget(null);
      setWarning("");
      setFeedback(`${target.name} dihapus.`);
    } catch {
      setDeleteFailure("Produk gagal dihapus. Periksa koneksi lalu coba lagi.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={openAdd} disabled={full}>
          <AdminIcon name="plus" className="h-4 w-4" />
          Tambah Produk
        </Button>
        <p className="text-sm text-muted">{items.length} dari maksimal {PRODUCT_LIMITS.count} produk · Harga dalam Rupiah</p>
      </div>

      {feedback && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg border border-success/20 bg-success-soft px-3 py-2 text-sm font-medium text-success"
        >
          <AdminIcon name="tick" className="mt-0.5 h-4 w-4 shrink-0" />
          {feedback}
        </p>
      )}

      {warning && (
        <p role="alert" className="rounded-lg bg-warning-soft px-3 py-2 text-sm font-medium text-warning">
          {warning}
        </p>
      )}

      <SectionCard
        id="daftar-produk"
        title="Daftar produk dan jasa"
        className="rounded-2xl"
        bodyClassName="pt-1 sm:pt-2"
        footer={
          <div className="w-full space-y-3">
            <ListMeta
              page={activePage}
              pageSize={PRODUCT_PAGE_SIZE}
              totalItems={items.length}
              totalPages={totalPages}
            />
            <TablePager
              page={activePage}
              totalPages={totalPages}
              onPageChange={setPage}
              label="Paginasi produk dan jasa"
            />
            {activePage === totalPages && <NoNextPage />}
          </div>
        }
      >
        <ProductList
          items={pageItems}
          onEdit={openEdit}
          onDelete={(product) => {
            setDeleteFailure("");
            setDeleteTarget(product);
          }}
        />
      </SectionCard>

      <p className="text-sm text-muted">Perubahan produk hanya berlaku untuk {business.name} milik Anda.</p>

      <ProductFormDialog
        key={`${formSession}-${editing?.id ?? "new"}`}
        open={formOpen}
        product={editing}
        onClose={() => setFormOpen(false)}
        submit={editing ? (input) => update({ id: editing.id, input }) : add}
        onSaved={handleSaved}
      />

      <DeleteProductDialog
        open={Boolean(deleteTarget)}
        product={deleteTarget}
        businessName={business.name}
        pending={deleting}
        failure={deleteFailure}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
      />
    </div>
  );
}
