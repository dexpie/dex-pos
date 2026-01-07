'use client';

import { useState } from 'react';
import { db } from '@/lib/db';
import { useRouter } from 'next/navigation';
import { Key, ArrowRight, Loader2 } from 'lucide-react';

export default function ActivatePage() {
    const router = useRouter();
    const [licenseKey, setLicenseKey] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleActivate = async () => {
        setError('');

        // Basic validation
        if (!licenseKey.trim()) {
            setError('Masukkan kode lisensi');
            return;
        }

        // Expected format: DEXPOS-XXXX-XXXX-XXXX (for demo, accept any with this pattern)
        const pattern = /^DEXPOS-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/i;
        if (!pattern.test(licenseKey.trim())) {
            setError('Format kode tidak valid. Contoh: DEXPOS-ABCD-1234-EFGH');
            return;
        }

        setIsLoading(true);

        try {
            // In production, you would validate against your server here
            // For now, we accept any valid format
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call

            // Save activation
            await db.appConfig.add({
                licenseKey: licenseKey.trim().toUpperCase(),
                isActivated: true,
                pinHash: '',
                activatedAt: new Date()
            });

            router.push('/setup');
        } catch (err) {
            setError('Aktivasi gagal. Coba lagi.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-xl border border-stone-200 p-8">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Key className="w-8 h-8 text-teal-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-stone-800">Aktivasi DexPOS</h1>
                        <p className="text-stone-500 mt-2 text-sm">Masukkan kode lisensi yang Anda terima saat pembelian</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Kode Lisensi</label>
                            <input
                                type="text"
                                placeholder="DEXPOS-XXXX-XXXX-XXXX"
                                value={licenseKey}
                                onChange={(e) => setLicenseKey(e.target.value.toUpperCase())}
                                className="w-full px-4 py-3 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent font-mono text-center tracking-wider"
                                maxLength={22}
                            />
                            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                        </div>

                        <button
                            onClick={handleActivate}
                            disabled={isLoading}
                            className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-stone-300 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Memverifikasi...
                                </>
                            ) : (
                                <>
                                    Aktivasi
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </div>

                    <p className="text-center text-stone-400 text-xs mt-6">
                        Belum punya lisensi? <a href="#" className="text-teal-600 hover:underline">Beli di sini</a>
                    </p>
                </div>
            </div>
        </div>
    );
}
