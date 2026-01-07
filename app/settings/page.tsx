'use client';

import { db, resetDatabase } from '@/lib/db';
import { Save, Upload, RotateCcw, AlertTriangle, Download } from 'lucide-react';
import { useRef } from 'react';

export default function SettingsPage() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleBackup = async () => {
        try {
            const allData: Record<string, any[]> = {};

            // Iterate all tables
            for (const table of db.tables) {
                allData[table.name] = await table.toArray();
            }

            const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `dexpos-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            alert('Gagal membuat backup: ' + error);
        }
    };

    const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!confirm('PERINGATAN: Restore akan menimpa/menggabungkan data yang ada. Disarankan backup dulu sebelum lanjut. Yakin ingin restore?')) {
            return;
        }

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const data = JSON.parse(event.target?.result as string);

                await db.transaction('rw', db.tables, async () => {
                    // Optional: Clear existing data before restore?
                    // For now, let's just specific keys or maybe safer to just add
                    // But user usually expects "Restore" to "Replace" or "Reset then Add"

                    // Let's go with "Clear and Replace" for a clean state restore to avoid ID conflicts
                    await Promise.all(db.tables.map(table => table.clear()));

                    for (const tableName of Object.keys(data)) {
                        const table = db.table(tableName);
                        if (table) {
                            await table.bulkAdd(data[tableName]);
                        }
                    }
                });

                alert('Restore berhasil! Halaman akan dimuat ulang.');
                window.location.reload();
            } catch (error) {
                alert('Gagal restore data. Pastikan file valid JSON backup DexPOS. Error: ' + error);
            }
        };
        reader.readAsText(file);
    };

    const handleReset = async () => {
        if (confirm('BAHAYA! Ini akan MENGHAPUS SEMUA DATA transaksi dan produk. Tindakan ini tidak bisa dibatalkan.\n\nKetik "RESET" untuk konfirmasi.')) {
            await resetDatabase();
            window.location.reload();
        }
    }

    return (
        <div className="space-y-6 max-w-4xl">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Pengaturan</h1>
                <p className="text-slate-500">Backup, restore, dan manajemen data</p>
            </div>

            {/* Data Management Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50 font-semibold text-slate-700 flex item-center gap-2">
                    <Save size={18} /> Manajemen Data (Backup & Restore)
                </div>

                <div className="p-6 space-y-6">
                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Backup */}
                        <div className="flex-1 p-4 border border-blue-100 bg-blue-50 rounded-lg">
                            <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                                <Download size={18} /> Backup Data
                            </h3>
                            <p className="text-sm text-blue-700 mb-4">
                                Download semua data produk dan transaksi ke dalam file JSON. Simpan file ini di tempat aman (Google Drive/Flashdisk).
                            </p>
                            <button
                                onClick={handleBackup}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-sm transition-colors"
                            >
                                Download Backup
                            </button>
                        </div>

                        {/* Restore */}
                        <div className="flex-1 p-4 border border-emerald-100 bg-emerald-50 rounded-lg">
                            <h3 className="font-bold text-emerald-900 mb-2 flex items-center gap-2">
                                <Upload size={18} /> Restore Data
                            </h3>
                            <p className="text-sm text-emerald-700 mb-4">
                                Kembalikan data dari file backup.
                                <span className="font-bold text-red-600"> PERINGATAN: Data saat ini akan diganti total dengan data backup.</span>
                            </p>
                            <input
                                type="file"
                                accept=".json"
                                ref={fileInputRef}
                                className="hidden"
                                onChange={handleRestore}
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium shadow-sm transition-colors"
                            >
                                Upload File Backup
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-white rounded-xl shadow-sm border border-red-200 overflow-hidden">
                <div className="p-4 border-b border-red-100 bg-red-50 font-semibold text-red-700 flex item-center gap-2">
                    <AlertTriangle size={18} /> Danger Zone
                </div>
                <div className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                        <h3 className="font-bold text-slate-800">Reset Database</h3>
                        <p className="text-sm text-slate-500">Hapus semua produk dan riwayat transaksi. Aplikasi kembali seperti baru install.</p>
                    </div>
                    <button
                        onClick={handleReset}
                        className="px-4 py-2 border border-red-300 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors"
                    >
                        Reset Semua Data
                    </button>
                </div>
            </div>
        </div>
    );
}
