'use client';

import { useMemo, useState } from 'react';
import {
  Search,
  X,
  Clock3,
  MapPin,
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  User,
} from 'lucide-react';
import KartuStat from '@/components/ui/KartuStat';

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

const gaya: Record<string, { pil: string; titik: string; garis: string; blok: string }> = {
  menunggu: { pil: 'border-amber-200 bg-amber-50 text-amber-700', titik: 'bg-amber-500', garis: 'bg-amber-400', blok: 'bg-amber-50 text-amber-700' },
  disetujui: { pil: 'border-emerald-200 bg-emerald-50 text-emerald-700', titik: 'bg-emerald-500', garis: 'bg-emerald-500', blok: 'bg-emerald-50 text-emerald-700' },
  ditolak: { pil: 'border-rose-200 bg-rose-50 text-rose-700', titik: 'bg-rose-500', garis: 'bg-rose-500', blok: 'bg-rose-50 text-rose-700' },
  selesai: { pil: 'border-slate-200 bg-slate-100 text-slate-600', titik: 'bg-slate-400', garis: 'bg-slate-300', blok: 'bg-slate-100 text-slate-600' },
};
const gayaDasar = { pil: 'border-slate-200 bg-slate-50 text-slate-600', titik: 'bg-slate-400', garis: 'bg-slate-300', blok: 'bg-slate-100 text-slate-600' };
const ambilGaya = (status?: string | null) => gaya[(status || '').toLowerCase()] || gayaDasar;

function StatusBadge({ status }: { status?: string | null }) {
  const value = (status || 'belum ada status').toLowerCase();
  const g = ambilGaya(status);
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${g.pil}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${g.titik}`} />
      {value}
    </span>
  );
}

function BlokTanggal({ value, status }: { value?: string | null; status?: string | null }) {
  const d = value ? new Date(`${value}T00:00:00`) : null;
  const ok = d && !Number.isNaN(d.getTime());
  return (
    <div className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl ${ambilGaya(status).blok}`}>
      <span className="text-[10px] font-semibold uppercase leading-none tracking-wide opacity-80">
        {ok ? new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(d!) : '-'}
      </span>
      <span className="mt-0.5 text-xl font-bold leading-none tabular-nums">{ok ? d!.getDate() : '-'}</span>
    </div>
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

  const hitung = (st: string) => data.filter((d) => (d.status || '').toLowerCase() === st).length;
  const pilih = (st: string) => { setFilterStatus((now) => (now === st ? '' : st)); setCurrentPage(1); };
  const stats = [
    { label: 'Total pengajuan', nilai: data.length, catatan: 'Semua status', ikon: 'total' as const, nada: 'blue' as const, utama: true, onKlik: () => { setFilterStatus(''); setCurrentPage(1); }, aktif: filterStatus === '' },
    { label: 'Menunggu', nilai: hitung('menunggu'), catatan: 'Belum diproses', ikon: 'menunggu' as const, nada: 'amber' as const, persen: data.length ? Math.round((hitung('menunggu') / data.length) * 100) : 0, onKlik: () => pilih('menunggu'), aktif: filterStatus === 'menunggu' },
    { label: 'Disetujui', nilai: hitung('disetujui'), catatan: 'Siap dipakai', ikon: 'disetujui' as const, nada: 'emerald' as const, persen: data.length ? Math.round((hitung('disetujui') / data.length) * 100) : 0, onKlik: () => pilih('disetujui'), aktif: filterStatus === 'disetujui' },
    { label: 'Ditolak', nilai: hitung('ditolak'), catatan: 'Tidak disetujui', ikon: 'ditolak' as const, nada: 'rose' as const, persen: data.length ? Math.round((hitung('ditolak') / data.length) * 100) : 0, onKlik: () => pilih('ditolak'), aktif: filterStatus === 'ditolak' },
  ];
  const kolom = 'h-11 w-full appearance-none rounded-xl border border-[#d3dcee] bg-white/80 text-sm text-slate-700 outline-none transition focus:border-[#5a84ff] focus:bg-white focus:ring-4 focus:ring-blue-500/15';
  const adaFilter = Boolean(search || filterRuangan || filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Daftar Peminjaman</h1>
        <p className="text-sm text-slate-600">Pantau pengajuan peminjaman sarana dan prasarana sekolah. Pilih kartu di bawah untuk menyaring.</p>
      </div>

      <KartuStat items={stats} />

      <section className="overflow-hidden rounded-3xl border border-white bg-white/75 shadow-[0_18px_50px_-28px_rgba(11,27,77,.45)] backdrop-blur-md">
        <div className="border-b border-[#dde5f3] p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_minmax(170px,230px)_minmax(150px,190px)_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
              <input
                type="search"
                placeholder="Cari nama, asal, ruangan..."
                aria-label="Cari peminjaman"
                className={`${kolom} pl-10 pr-3 placeholder:text-slate-400`}
                value={search}
                onChange={(event) => { setSearch(event.target.value); setCurrentPage(1); }}
              />
            </div>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <select value={filterRuangan} onChange={(event) => { setFilterRuangan(event.target.value); setCurrentPage(1); }} aria-label="Filter ruangan" className={`${kolom} pl-10 pr-9`}>
                <option value="">Semua ruangan</option>
                {rooms.map((room) => <option key={room} value={room}>{room}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            </div>
            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <select value={filterStatus} onChange={(event) => { setFilterStatus(event.target.value); setCurrentPage(1); }} aria-label="Filter status" className={`${kolom} pl-10 pr-9`}>
                <option value="">Semua status</option>
                <option value="menunggu">Menunggu</option>
                <option value="disetujui">Disetujui</option>
                <option value="ditolak">Ditolak</option>
                <option value="selesai">Selesai</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            </div>
            <button onClick={resetFilters} disabled={!adaFilter} className="h-11 rounded-xl border border-[#d3dcee] bg-white/80 px-4 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40">Reset</button>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Menampilkan <strong className="font-semibold text-slate-800">{filtered.length}</strong> dari {data.length} pengajuan
          </p>
        </div>

        <ul className="divide-y divide-[#e6ecf7]">
          {paginatedData.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setSelected(item)}
                aria-label={`Lihat detail peminjaman ${item.nama || ''}`}
                className="group relative flex w-full flex-col gap-3 px-4 py-4 text-left outline-none transition hover:bg-blue-50/60 focus-visible:bg-blue-50/80 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/40 sm:px-6 lg:grid lg:grid-cols-[3.5rem_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_7.5rem_1.5rem] lg:items-center lg:gap-5"
              >
                <span className={`absolute inset-y-3 left-0 w-1 rounded-r-full ${ambilGaya(item.status).garis}`} aria-hidden />
                <div className="flex items-start gap-3 lg:contents">
                  <BlokTanggal value={item.tanggal} status={item.status} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-slate-900" title={item.nama || ''}>{item.nama || '-'}</span>
                      <span className="shrink-0 text-[11px] tabular-nums text-slate-400">#{startIndex + index + 1}</span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500"><User size={12} className="shrink-0" />{item.kelas || 'Asal pemohon tidak tersedia'}</p>
                    <p className="mt-1 truncate text-xs text-slate-400" title={item.keperluan || ''}>{item.keperluan || 'Tidak ada keterangan'}</p>
                  </div>
                  <div className="lg:hidden"><StatusBadge status={item.status} /></div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pl-[4.25rem] lg:contents lg:pl-0">
                  <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800 lg:justify-self-start">
                    <MapPin size={12} className="shrink-0 text-blue-500" />{item.ruangan || '-'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-600">
                    <Clock3 size={13} className="text-slate-400" />{formatTime(item.jam_mulai)}–{formatTime(item.jam_selesai)}
                    <span className="text-slate-300 lg:hidden">·</span>
                    <span className="text-slate-400 lg:hidden">{formatDate(item.tanggal)}</span>
                  </span>
                  <span className="hidden lg:block lg:justify-self-start"><StatusBadge status={item.status} /></span>
                  <ChevronRight size={16} className="ml-auto hidden text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600 lg:block" />
                </div>
              </button>
            </li>
          ))}
        </ul>

        {filtered.length === 0 && (
          <div className="px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-500"><Search size={22} /></div>
            <p className="mt-3 text-sm font-semibold text-slate-800">Tidak ada pengajuan yang cocok</p>
            <p className="mt-1 text-xs text-slate-500">Ubah kata kunci atau filter, atau tampilkan semua data.</p>
            <button onClick={resetFilters} className="mt-4 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700">Tampilkan semua</button>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-[#dde5f3] bg-white/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="text-xs text-slate-500">
            Data <strong className="font-semibold text-slate-800">{firstItem}–{lastItem}</strong> dari <strong className="font-semibold text-slate-800">{filtered.length}</strong>
          </div>
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center gap-1.5" aria-label="Navigasi halaman daftar peminjaman">
              <button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={safePage <= 1} className="inline-flex h-9 items-center gap-1 rounded-full border border-[#d3dcee] bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-35">
                <ChevronLeft size={14} /> Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1)
                .filter((page) => page === 1 || page === totalPages || Math.abs(page - safePage) <= 1)
                .map((page, index, pages) => (
                  <span key={page} className="contents">
                    {index > 0 && page - pages[index - 1] > 1 && <span className="px-1 text-xs text-slate-400">…</span>}
                    <button type="button" onClick={() => setCurrentPage(page)} aria-current={page === safePage ? 'page' : undefined} aria-label={`Halaman ${page}`}
                      className={`h-9 min-w-9 rounded-full px-3 text-xs font-semibold tabular-nums transition ${page === safePage ? 'bg-blue-600 text-white shadow-[0_8px_18px_-8px_rgba(0,56,243,.8)]' : 'text-slate-500 hover:bg-white hover:text-blue-700'}`}>
                      {page}
                    </button>
                  </span>
                ))}
              <button type="button" onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} disabled={safePage >= totalPages} className="inline-flex h-9 items-center gap-1 rounded-full border border-[#d3dcee] bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-35">
                Berikutnya <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#060f33]/55 p-3 backdrop-blur-sm sm:p-5" onClick={() => setSelected(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="detail-title" className="my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-white/70 bg-white shadow-[0_30px_80px_-20px_rgba(6,15,51,.6)]" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-slate-100 bg-gradient-to-br from-blue-50 to-white px-5 py-5 sm:px-6">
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
            <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6"><button onClick={() => setSelected(null)} className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700">Tutup</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
