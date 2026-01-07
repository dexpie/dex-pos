'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db, Product } from '@/lib/db';
import { Search, Plus } from 'lucide-react';
import { useState } from 'react';

interface ProductGridProps {
    onAddToCart: (product: Product) => void;
}

export function ProductGrid({ onAddToCart }: ProductGridProps) {
    const [search, setSearch] = useState('');

    const products = useLiveQuery(
        async () => {
            if (search) {
                return await db.products
                    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
                    .toArray();
            }
            return await db.products.toArray();
        },
        [search]
    );

    const seedData = async () => {
        await db.products.bulkAdd([
            { name: 'Nasi Goreng Spesial', price: 25000, stock: 100, createdAt: new Date() },
            { name: 'Es Teh Manis', price: 5000, stock: 200, createdAt: new Date() },
            { name: 'Ayam Geprek', price: 18000, stock: 50, createdAt: new Date() },
            { name: 'Kopi Hitam', price: 8000, stock: 150, createdAt: new Date() },
        ]);
    };

    return (
        <div className="flex flex-col h-full overflow-hidden">
            {/* Search Header */}
            <div className="mb-4 flex gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                    <input
                        type="text"
                        placeholder="Cari produk..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Grid */}
            <div className="flex-1 overflow-auto">
                {products?.length === 0 && (
                    <div className="text-center py-10">
                        <p className="text-stone-500 mb-4">Belum ada produk.</p>
                        <button onClick={seedData} className="px-4 py-2 bg-teal-50 text-teal-600 rounded-lg hover:bg-teal-100 text-sm font-medium">
                            + Tambah Data Contoh
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                    {products?.map((product) => (
                        <div
                            key={product.id}
                            onClick={() => onAddToCart(product)}
                            className="group cursor-pointer bg-white rounded-lg p-3 border border-stone-200 hover:border-teal-400 hover:shadow-md transition-all duration-150"
                        >
                            <div className="aspect-square bg-stone-50 rounded-md mb-2.5 flex items-center justify-center text-stone-300 group-hover:bg-teal-50 group-hover:text-teal-400 transition-colors">
                                <PackageIcon className="w-10 h-10" />
                            </div>
                            <div className="space-y-0.5">
                                <h3 className="font-medium text-stone-800 truncate text-sm">{product.name}</h3>
                                <div className="flex items-center justify-between">
                                    <p className="text-teal-600 font-semibold">
                                        <span className="text-[10px] font-normal text-stone-400 mr-0.5">Rp</span>
                                        {product.price.toLocaleString('id-ID')}
                                    </p>
                                    {product.stock <= 5 && (
                                        <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-medium">
                                            Sisa {product.stock}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function PackageIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="m7.5 4.27 9 5.15" />
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            <path d="m3.3 7 8.7 5 8.7-5" />
            <path d="M12 22v-10" />
        </svg>
    )
}
