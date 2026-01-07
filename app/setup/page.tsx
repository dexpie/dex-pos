'use client';

import { useState } from 'react';
import { db } from '@/lib/db';
import { useRouter } from 'next/navigation';
import { Store, ArrowRight, Loader2 } from 'lucide-react';

export default function SetupPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [form, setForm] = useState({
        storeName: '',
        address: '',
        phone: '',
        cashierName: ''
    });

    const handleSubmit = async () => {
        if (!form.storeName.trim()) {
            alert('Nama toko wajib diisi');
            return;
        }

        setIsLoading(true);

        try {
            await db.storeProfile.add({
                storeName: form.storeName.trim(),
                address: form.address.trim(),
                phone: form.phone.trim(),
                cashierName: form.cashierName.trim() || 'Admin'
            });

            router.push('/pin-setup');
        } catch (err) {
            alert('Gagal menyimpan. Coba lagi.');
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
                            <Store className="w-8 h-8 text-teal-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-stone-800">Profil Toko</h1>
                        <p className="text-stone-500 mt-2 text-sm">Informasi ini akan muncul di struk pembayaran</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Nama Toko *</label>
                            <input
                                type="text"
                                placeholder="Contoh: Warung Berkah"
                                value={form.storeName}
                                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                                className="w-full px-4 py-3 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Alamat</label>
                            <input
                                type="text"
                                placeholder="Contoh: Jl. Merdeka No. 10"
                                value={form.address}
                                onChange={(e) => setForm({ ...form, address: e.target.value })}
                                className="w-full px-4 py-3 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Telepon</label>
                            <input
                                type="text"
                                placeholder="Contoh: 0812-3456-7890"
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                className="w-full px-4 py-3 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Nama Kasir</label>
                            <input
                                type="text"
                                placeholder="Contoh: Ahmad"
                                value={form.cashierName}
                                onChange={(e) => setForm({ ...form, cashierName: e.target.value })}
                                className="w-full px-4 py-3 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                            />
                        </div>

                        <button
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-stone-300 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 mt-6"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                <>
                                    Lanjut
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
