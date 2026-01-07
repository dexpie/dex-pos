'use client';

import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Product } from '@/lib/db';
import { Plus, Search, Edit, Trash2, PackageOpen } from 'lucide-react';
import { ProductForm } from '@/components/inventory/ProductForm';

export default function ProductsPage() {
    const [search, setSearch] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const products = useLiveQuery(
        async () => {
            let collection = db.products.toCollection();
            if (search) {
                collection = db.products
                    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()) ||
                        (p.barcode?.includes(search) ?? false));
            }
            return await collection.reverse().sortBy('createdAt');
        },
        [search]
    );

    const handleSave = async (data: Omit<Product, 'id' | 'createdAt'>) => {
        try {
            if (editingProduct?.id) {
                await db.products.update(editingProduct.id, data);
            } else {
                await db.products.add({
                    ...data,
                    createdAt: new Date()
                });
            }
            setIsFormOpen(false);
            setEditingProduct(null);
        } catch (error) {
            alert('Error saving: ' + error);
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm('Yakin ingin menghapus produk ini?')) {
            await db.products.delete(id);
        }
    };

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        setIsFormOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Manajemen Produk</h1>
                    <p className="text-slate-500">Kelola stok dan harga produk Anda</p>
                </div>
                <button
                    onClick={() => {
                        setEditingProduct(null);
                        setIsFormOpen(true);
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium shadow-lg shadow-blue-900/20"
                >
                    <Plus size={20} /> Tambah Produk
                </button>
            </div>

            {/* Toolbar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="Cari nama atau barcode..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-600">Nama Produk</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Kategori</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Harga</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Stok</th>
                            <th className="px-6 py-4 font-semibold text-slate-600 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {products?.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-12 text-center text-slate-400">
                                    <div className="flex flex-col items-center gap-2">
                                        <PackageOpen size={48} className="opacity-20" />
                                        <p>Tidak ada produk ditemukan.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            products?.map((product) => (
                                <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-800">{product.name}</div>
                                        <div className="text-xs text-slate-400">{product.barcode || '-'}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full capitalize">
                                            {product.category || 'Umum'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-mono text-slate-700">Rp {product.price.toLocaleString('id-ID')}</td>
                                    <td className="px-6 py-4">
                                        <span className={`font-bold ${product.stock < 10 ? 'text-red-500' : 'text-slate-700'}`}>
                                            {product.stock}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button
                                            onClick={() => handleEdit(product)}
                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(product.id!)}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {isFormOpen && (
                <ProductForm
                    initialData={editingProduct}
                    onSave={handleSave}
                    onCancel={() => {
                        setIsFormOpen(false);
                        setEditingProduct(null);
                    }}
                />
            )}
        </div>
    );
}
