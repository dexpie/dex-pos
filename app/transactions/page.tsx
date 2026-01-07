'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Calendar, TrendingUp, Download } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import * as XLSX from 'xlsx';

export default function TransactionsPage() {
    const transactions = useLiveQuery(() => db.transactions.reverse().toArray());

    const totalRevenue = transactions?.reduce((sum, t) => sum + t.total, 0) || 0;
    const totalTransactions = transactions?.length || 0;

    const handleExportExcel = () => {
        if (!transactions || transactions.length === 0) {
            alert('Belum ada data untuk di-export.');
            return;
        }

        const dataToExport = transactions.map(t => ({
            ID: t.id,
            Tanggal: format(t.date, 'yyyy-MM-dd HH:mm:ss'),
            Total: t.total,
            Metode: t.paymentMethod,
            Items: t.items.map(i => `${i.name} (${i.quantity}x)`).join(', ')
        }));

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(dataToExport);
        XLSX.utils.book_append_sheet(wb, ws, "Transaksi");
        XLSX.writeFile(wb, `DexPOS-Laporan-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Riwayat Transaksi</h1>
                    <p className="text-slate-500">Rekap penjualan dan pendapatan</p>
                </div>
                <button
                    onClick={handleExportExcel}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center gap-2 font-medium shadow-sm transition-colors"
                >
                    <Download size={18} /> Export Excel
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500">Total Pendapatan</p>
                        <h3 className="text-2xl font-bold text-slate-800">Rp {totalRevenue.toLocaleString('id-ID')}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500">Total Transaksi</p>
                        <h3 className="text-2xl font-bold text-slate-800">{totalTransactions}</h3>
                    </div>
                </div>
            </div>

            {/* List */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 font-semibold text-slate-700">
                    Transaksi Terakhir
                </div>
                <div className="divide-y divide-slate-100">
                    {transactions?.length === 0 ? (
                        <div className="p-8 text-center text-slate-400">Belum ada transaksi</div>
                    ) : (
                        transactions?.map((trx) => (
                            <div key={trx.id} className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center">
                                <div>
                                    <p className="font-bold text-slate-700 text-lg">Rp {trx.total.toLocaleString('id-ID')}</p>
                                    <p className="text-sm text-slate-500">
                                        {format(trx.date, 'dd MMMM yyyy, HH:mm', { locale: id })} • {trx.items.length} Barang
                                    </p>
                                    <div className="mt-1 text-xs text-slate-400">
                                        {trx.items.map(i => i.name).join(', ')}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold capitalize">
                                        {trx.paymentMethod}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
