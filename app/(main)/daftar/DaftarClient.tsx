'use client';

import { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  X,
  CalendarDays,
  Clock3,
  MapPin,
  ClipboardList,
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
} from 'lucide-react';

type Peminjaman = {
  id: string | number;
  nama?: string | null;
  kelas?: string | null;
  ruangan?: string | null;
  tanggal?: string | null;
  jam_mulai?: string | null;
  jam_selesai?: string | null;
  keperluan?: string | null;
  status?: string | null;
  alasan_penolakan?: string | null;
  [key: string]: any;
};

const statusStyles: Record<string, string> = {
  menunggu: 'border-amber-200 bg-amber-50 text-amber-700',
  disetujui: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  ditolak: 'border-rose-200 bg-rose-50 text-rose-700',
  selesai: 'border-slate-200 bg-slate-100 text-slate-600',
};

function StatusBadge({ status }: { status?: string | null }) {
  const value = (status || 'belum ada status').toLowerCase();
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${statusStyles[value] || 'border-slate-200 bg-slate-50 text-slate-600'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${value === 'disetujui' ? 'bg-emerald-500' : value === 'ditolak' ? 'bg-rose-500' : value === 'menunggu' ? 'bg-amber-500' : 'bg-slate-400'}`} />
      {value}
    </span>
  );
}

function formatDate(value?: string | null) {
  if (!value) return '-';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function formatTime(value?: string | null) {
  return value ? value.slice(0, 5) : '--:--';
}

export default function DaftarClient({ data }: { data: Peminjaman[] }) {
  const [search, setSearch] = useState('');
  const [filterRuangan, setFilterRuangan] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selected, setSelected] = useState<Peminjaman | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  const rooms = useMemo(
    () => Array.from(new Set(data.map((item) => item.ruangan).filter((room): room is string => Boolean(room)))).sort((a, b) => a.localeCompare(b, 'id')),
    [data],
  );

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return data.filter((item) => {
      const searchable = [item.nama, item.kelas, item.ruangan, item.keperluan]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return (
        (!keyword || searchable.includes(keyword)) &&
        (!filterRuangan || item.ruangan === filterRuangan) &&
        (!filterStatus || item.status === filterStatus)
      );
    });
  }, [data, search, filterRuangan, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedData = filtered.slice(startIndex, startIndex + pageSize);
  const firstItem = filtered.length === 0 ? 0 : startIndex + 1;
  const lastItem = Math.min(startIndex + pageSize, filtered.length);

  const resetFilters = () => {
    setSearch('');
    setFilterRuangan('');
    setFilterStatus('');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <ClipboardList size={13} /> Data peminjaman
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Daftar Peminjaman</h1>
          <p className="mt-1 text-sm text-slate-500">Pantau pengajuan peminjaman sarana dan prasarana sekolah.</p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm sm:self-auto">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><ClipboardList size={16} /></div>
          <div>
            <p className="text-[11px] font-medium text-slate-500">Data ditemukan</p>
            <p className="text-lg font-bold leading-5 text-slate-900 tabular-nums">{filtered.length}<span className="ml-1 text-xs font-medium text-slate-400">/ {data.length}</span></p>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-[0_16px_48px_rgba(15,23,42,0.06)]">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <SlidersHorizontal size={16} className="text-slate-400" />
            Cari dan filter data
          </div>
          <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_minmax(170px,220px)_minmax(150px,190px)_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
              <input
                type="search"
                placeholder="Cari nama, asal, ruangan..."
                aria-label="Cari peminjaman"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setCurrentPage(1); }}
              />
            </div>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <select
                value={filterRuangan}
                onChange={(event) => { setFilterRuangan(event.target.value); setCurrentPage(1); }}
                aria-label="Filter ruangan"
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-9 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              >
                <option value="">Semua ruangan</option>
                {rooms.map((room) => <option key={room} value={room}>{room}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            </div>
            <div className="relative">
              <select
                value={filterStatus}
                onChange={(event) => { setFilterStatus(event.target.value); setCurrentPage(1); }}
                aria-label="Filter status"
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 pr-9 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              >
                <option value="">Semua status</option>
                <option value="menunggu">Menunggu</option>
                <option value="disetujui">Disetujui</option>
                <option value="ditolak">Ditolak</option>
                <option value="selesai">Selesai</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            </div>
            <button onClick={resetFilters} className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50">Reset</button>
          </div>
        </div>

        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[1000px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                <th className="w-16 px-5 py-4 text-center">No.</th>
                <th className="px-5 py-4">Peminjam</th>
                <th className="px-4 py-4">Asal pemohon</th>
                <th className="px-4 py-4">Tempat</th>
                <th className="px-4 py-4">Tanggal</th>
                <th className="px-4 py-4">Waktu</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-5 py-4 text-right"> </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedData.map((item, index) => (
                <tr key={item.id} className="group transition-colors hover:bg-blue-50/35">
                  <td className="px-5 py-4 text-center">
                    <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-semibold tabular-nums text-slate-500">{startIndex + index + 1}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="max-w-[220px] truncate font-semibold text-slate-800" title={item.nama || ''}>{item.nama || '-'}</div>
                    <div className="mt-1 max-w-[220px] truncate text-xs text-slate-400" title={item.keperluan || ''}>{item.keperluan || 'Tidak ada keterangan'}</div>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{item.kelas || '-'}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex max-w-[180px] items-center gap-1.5 truncate rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700"><MapPin size={12} className="shrink-0 text-slate-400" />{item.ruangan || '-'}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-slate-600">{formatDate(item.tanggal)}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-slate-600"><span className="inline-flex items-center gap-1.5"><Clock3 size={13} className="text-slate-400" />{formatTime(item.jam_mulai)}–{formatTime(item.jam_selesai)}</span></td>
                  <td className="px-4 py-4"><StatusBadge status={item.status} /></td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => setSelected(item)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">
                      <Eye size={14} /> Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-slate-100 lg:hidden">
          {paginatedData.map((item, index) => (
            <article key={item.id} className="p-4 transition-colors hover:bg-slate-50/70 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-semibold tabular-nums text-slate-500">{startIndex + index + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-slate-900">{item.nama || '-'}</h3>
                  <p className="mt-1 truncate text-xs text-slate-500">{item.kelas || 'Asal pemohon tidak tersedia'}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-xs">
                <div className="min-w-0"><p className="mb-1 text-slate-400">Tempat</p><p className="flex items-center gap-1.5 truncate font-medium text-slate-700"><MapPin size={13} className="shrink-0 text-slate-400" />{item.ruangan || '-'}</p></div>
                <div><p className="mb-1 text-slate-400">Tanggal</p><p className="flex items-center gap-1.5 font-medium text-slate-700"><CalendarDays size={13} className="text-slate-400" />{formatDate(item.tanggal)}</p></div>
                <div className="col-span-2"><p className="mb-1 text-slate-400">Waktu</p><p className="flex items-center gap-1.5 font-medium text-slate-700"><Clock3 size={13} className="text-slate-400" />{formatTime(item.jam_mulai)}–{formatTime(item.jam_selesai)}</p></div>
              </div>
              <button onClick={() => setSelected(item)} className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"><Eye size={14} /> Lihat detail</button>
            </article>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="px-5 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Search size={21} /></div>
            <p className="mt-3 text-sm font-semibold text-slate-700">Data tidak ditemukan</p>
            <p className="mt-1 text-xs text-slate-400">Coba ubah kata kunci atau filter pencarian.</p>
            <button onClick={resetFilters} className="mt-4 text-xs font-semibold text-blue-700 hover:text-blue-800">Hapus semua filter</button>
          </div>
        )}
        <div className="flex flex-col gap-1 border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-500">
              Menampilkan <strong className="font-semibold text-slate-800">{firstItem}–{lastItem}</strong> dari <strong className="font-semibold text-slate-800">{filtered.length}</strong> data
              <span className="ml-1 text-slate-400">(total {data.length} pengajuan)</span>
            </div>
            {totalPages > 1 && (
            <div className="flex flex-wrap items-center gap-1.5" aria-label="Navigasi halaman daftar peminjaman">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={safePage <= 1}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft size={14} /> Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1)
                .filter((page) => page === 1 || page === totalPages || Math.abs(page - safePage) <= 1)
                .map((page, index, pages) => (
                  <span key={page} className="contents">
                    {index > 0 && page - pages[index - 1] > 1 && <span className="px-1 text-xs text-slate-400">…</span>}
                    <button
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      aria-current={page === safePage ? 'page' : undefined}
                      aria-label={`Halaman ${page}`}
                      className={`h-9 min-w-9 rounded-full px-3 text-xs font-semibold tabular-nums transition ${page === safePage ? 'bg-slate-900 text-white shadow-sm' : 'border border-transparent text-slate-500 hover:border-slate-200 hover:bg-white hover:text-slate-900'}`}
                    >
                      {page}
                    </button>
                  </span>
                ))}
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                disabled={safePage >= totalPages}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
              >
                Berikutnya <ChevronRight size={14} />
              </button>
            </div>
            )}
          </div>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/45 p-3 backdrop-blur-[3px] sm:p-5" onClick={() => setSelected(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="detail-title" className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/70 bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
              <div>
                <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-700"><FileText size={13} /> Rincian pengajuan</div>
                <h2 id="detail-title" className="text-lg font-bold text-slate-900">Detail Peminjaman</h2>
                <p className="mt-1 text-xs text-slate-500">Informasi lengkap pengajuan peminjaman.</p>
              </div>
              <button aria-label="Tutup detail" onClick={() => setSelected(null)} className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X size={19} /></button>
            </div>
            <div className="space-y-5 p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Nama peminjam</p><p className="text-sm font-semibold text-slate-800">{selected.nama || '-'}</p></div>
                <div><p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Asal pemohon</p><p className="text-sm font-medium text-slate-700">{selected.kelas || '-'}</p></div>
                <div><p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Tempat dipinjam</p><p className="text-sm font-medium text-slate-700">{selected.ruangan || '-'}</p></div>
                <div><p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Tanggal</p><p className="text-sm font-medium text-slate-700">{formatDate(selected.tanggal)}</p></div>
                <div><p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Waktu</p><p className="text-sm font-medium text-slate-700">{formatTime(selected.jam_mulai)}–{formatTime(selected.jam_selesai)}</p></div>
                <div className="sm:col-span-2"><p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Status pengajuan</p><StatusBadge status={selected.status} /></div>
              </div>
              <div><p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Keperluan</p><div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm leading-6 text-slate-700">{selected.keperluan || 'Tidak ada keterangan.'}</div></div>
              {selected.status === 'ditolak' && selected.alasan_penolakan && (
                <div><p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-rose-600">Alasan penolakan</p><div className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm leading-6 text-rose-700">{selected.alasan_penolakan}</div></div>
              )}
            </div>
            <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6"><button onClick={() => setSelected(null)} className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700">Tutup</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
