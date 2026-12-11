'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, X, XCircle } from 'lucide-react';

import {
  approvePeminjaman,
  rejectPeminjaman,
  deletePeminjaman,
  updatePeminjaman,
} from '@/lib/actions';
import { PAGE_SIZE, clampPage, urutkan, type UrutPeminjaman } from '@/lib/paginate';

import AdminStats from './admin/AdminStats';
import AdminToolbar from './admin/AdminToolbar';
import AdminTanggalSummary from './admin/AdminTanggalSummary';
import AdminDesktopTable from './admin/AdminDesktopTable';
import AdminMobileCards from './admin/AdminMobileCards';
import Pagination from './admin/Pagination';
import DetailDialog from './admin/DetailDialog';
import EditDialog from './admin/EditDialog';
import RejectDialog from './admin/RejectDialog';
import ConfirmDialog from './admin/ConfirmDialog';

type Dialog =
  | { type: 'detail'; item: any }
  | { type: 'edit'; item: any }
  | { type: 'reject'; item: any }
  | { type: 'delete'; item: any }
  | null;

type Notice = { type: 'success' | 'error'; text: string } | null;

export default function AdminTable({ data: initialData }: { data: any[] }) {
  const [data, setData] = useState(initialData);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [ruanganFilter, setRuanganFilter] = useState('');
  const [tanggalFilter, setTanggalFilter] = useState('');
  const [urut, setUrut] = useState<UrutPeminjaman>('prioritas');
  const [page, setPage] = useState(1);

  const tabelRef = useRef<HTMLElement>(null);

  // Pemberitahuan hilang sendiri
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(t);
  }, [notice]);

  // Kembali ke halaman 1 setiap filter atau urutan berubah
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, ruanganFilter, tanggalFilter, urut]);

  // Jumlah pengajuan (tidak termasuk yang ditolak) per tanggal, untuk titik penanda di kalender
  const marks = useMemo(() => {
    const m: Record<string, number> = {};
    for (const item of data) {
      if (item.status === 'ditolak') continue;
      const d = String(item.tanggal).slice(0, 10);
      m[d] = (m[d] ?? 0) + 1;
    }
    return m;
  }, [data]);

  const counts = useMemo(
    () => ({
      semua: data.length,
      menunggu: data.filter((i) => i.status === 'menunggu').length,
      disetujui: data.filter((i) => i.status === 'disetujui').length,
      ditolak: data.filter((i) => i.status === 'ditolak').length,
    }),
    [data]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const hasil = data.filter((item) => {
      const cocokSearch =
        !q ||
        String(item.nama ?? '').toLowerCase().includes(q) ||
        String(item.kelas ?? '').toLowerCase().includes(q);
      const cocokStatus = !statusFilter || item.status === statusFilter;
      const cocokRuangan = !ruanganFilter || item.ruangan === ruanganFilter;
      const cocokTanggal = !tanggalFilter || String(item.tanggal).slice(0, 10) === tanggalFilter;
      return cocokSearch && cocokStatus && cocokRuangan && cocokTanggal;
    });
    return urutkan(hasil, urut);
  }, [data, search, statusFilter, ruanganFilter, tanggalFilter, urut]);

  const current = clampPage(page, filtered.length, PAGE_SIZE);
  const pageData = useMemo(
    () => filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
    [filtered, current]
  );

  const goPage = (p: number) => {
    setPage(p);
    tabelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const refresh = async () => {
    const { getSemuaPeminjaman } = await import('@/lib/actions');
    setData(await getSemuaPeminjaman());
  };

  const manualRefresh = async () => {
    setRefreshing(true);
    try {
      await refresh();
      setNotice({ type: 'success', text: 'Data diperbarui.' });
    } catch (e) {
      setNotice({ type: 'error', text: e instanceof Error ? e.message : 'Gagal memuat data.' });
    } finally {
      setRefreshing(false);
    }
  };

  const approve = async (id: string) => {
    setLoadingId(id);
    try {
      await approvePeminjaman(id);
      await refresh();
      setNotice({ type: 'success', text: 'Peminjaman disetujui.' });
    } catch (e) {
      setNotice({ type: 'error', text: e instanceof Error ? e.message : 'Gagal menyetujui peminjaman.' });
    } finally {
      setLoadingId(null);
    }
  };

  const findItem = (id: string) => data.find((i) => i.id === id);

  const rowProps = {
    loadingId,
    onApprove: approve,
    onReject: (id: string) => {
      const item = findItem(id);
      if (item) setDialog({ type: 'reject', item });
    },
    onEdit: (item: any) => setDialog({ type: 'edit', item }),
    onDelete: (id: string) => {
      const item = findItem(id);
      if (item) setDialog({ type: 'delete', item });
    },
    onDetail: (item: any) => setDialog({ type: 'detail', item }),
  };

  return (
    <div className="space-y-5">
      <AdminStats
        total={counts.semua}
        menunggu={counts.menunggu}
        disetujui={counts.disetujui}
        ditolak={counts.ditolak}
      />

      <AdminToolbar
        search={search}
        setSearch={setSearch}
        status={statusFilter}
        setStatus={setStatusFilter}
        ruangan={ruanganFilter}
        setRuangan={setRuanganFilter}
        tanggal={tanggalFilter}
        setTanggal={setTanggalFilter}
        urut={urut}
        setUrut={setUrut}
        marks={marks}
        counts={counts}
        refreshing={refreshing}
        onRefresh={manualRefresh}
      />

      {tanggalFilter && <AdminTanggalSummary tanggal={tanggalFilter} data={data} />}

      {notice && (
        <div
          role="status"
          className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
            notice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {notice.type === 'success' ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
          <span className="flex-1">{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Tutup" className="opacity-60 hover:opacity-100">
            <X size={15} />
          </button>
        </div>
      )}

      <section
        ref={tabelRef}
        className="scroll-mt-28 overflow-hidden rounded-[20px] border border-slate-200/70 bg-white shadow-sm"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-slate-900">Data peminjaman</h2>
            <p className="mt-0.5 text-xs text-slate-500">Klik baris untuk melihat detail pengajuan.</p>
          </div>
          <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium tabular-nums text-slate-600">
            {filtered.length.toLocaleString('id-ID')} data
          </span>
        </div>

        <AdminDesktopTable data={pageData} {...rowProps} />
        <AdminMobileCards data={pageData} {...rowProps} />

        <div className="border-t border-slate-100">
          <Pagination page={current} total={filtered.length} pageSize={PAGE_SIZE} onPage={goPage} />
        </div>
      </section>

      {dialog?.type === 'detail' && (
        <DetailDialog open data={dialog.item} onClose={() => setDialog(null)} />
      )}

      {dialog?.type === 'edit' && (
        <EditDialog
          item={dialog.item}
          onClose={() => setDialog(null)}
          onSave={async (form) => {
            await updatePeminjaman(dialog.item.id, form);
            await refresh();
            setDialog(null);
            setNotice({ type: 'success', text: 'Perubahan tersimpan.' });
          }}
        />
      )}

      {dialog?.type === 'reject' && (
        <RejectDialog
          nama={dialog.item.nama}
          onClose={() => setDialog(null)}
          onConfirm={async (alasan) => {
            await rejectPeminjaman(dialog.item.id, alasan);
            await refresh();
            setDialog(null);
            setNotice({ type: 'success', text: 'Peminjaman ditolak.' });
          }}
        />
      )}

      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Hapus data peminjaman?"
          confirmLabel="Hapus"
          message={
            <>
              Data atas nama <b className="text-slate-900">{dialog.item.nama}</b> akan dihapus permanen dan tidak bisa
              dikembalikan.
            </>
          }
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            try {
              await deletePeminjaman(dialog.item.id);
              await refresh();
              setNotice({ type: 'success', text: 'Data dihapus.' });
            } catch (e) {
              setNotice({ type: 'error', text: e instanceof Error ? e.message : 'Gagal menghapus data.' });
            } finally {
              setDialog(null);
            }
          }}
        />
      )}
    </div>
  );
}
