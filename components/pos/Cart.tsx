'use client';

import { Product, TransactionItem } from '@/lib/db';
import { Trash2, Plus, Minus, ShoppingBag, ShoppingCart } from 'lucide-react';

interface CartProps {
    items: TransactionItem[];
    onUpdateQuantity: (productId: number, delta: number) => void;
    onRemoveItem: (productId: number) => void;
    onCheckout: () => void;
    isProcessing: boolean;
}

export function Cart({ items, onUpdateQuantity, onRemoveItem, onCheckout, isProcessing }: CartProps) {
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
        <div className="flex flex-col h-full bg-white rounded-lg border border-stone-200 overflow-hidden relative">
            <div className="p-4 border-b border-stone-100">
                <h2 className="text-base font-semibold text-stone-800 flex items-center gap-2">
                    <ShoppingBag className="text-teal-600" size={18} />
                    Keranjang
                </h2>
            </div>

            <div className="flex-1 overflow-auto p-3 space-y-2 pb-32">
                {items.length === 0 ? (
                    <div className="h-4/5 flex flex-col items-center justify-center text-stone-300">
                        <ShoppingCartIcon className="w-14 h-14 mb-3 opacity-40" />
                        <p className="font-medium text-stone-400 text-sm">Keranjang kosong</p>
                        <p className="text-xs text-stone-300 mt-1">Pilih produk di sebelah kiri</p>
                    </div>
                ) : (
                    items.map((item) => (
                        <div key={item.productId} className="flex justify-between items-start p-3 bg-stone-50 rounded-lg border border-stone-100 group">
                            <div className="flex-1 min-w-0 pr-2">
                                <h4 className="font-medium text-stone-700 truncate text-sm">{item.name}</h4>
                                <p className="text-xs text-stone-500 mt-0.5">Rp {item.price.toLocaleString('id-ID')}</p>
                            </div>

                            <div className="flex flex-col items-end gap-1.5">
                                <div className="flex items-center gap-1 bg-white rounded p-0.5 border border-stone-200">
                                    <button
                                        onClick={() => onUpdateQuantity(item.productId, -1)}
                                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-stone-100 text-stone-500"
                                    >
                                        <Minus size={14} />
                                    </button>
                                    <span className="w-5 text-center text-sm font-semibold text-stone-700 tabular-nums">{item.quantity}</span>
                                    <button
                                        onClick={() => onUpdateQuantity(item.productId, 1)}
                                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-teal-50 text-teal-600"
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>
                                <button
                                    onClick={() => onRemoveItem(item.productId)}
                                    className="text-[10px] text-red-500 hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    Hapus
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-stone-200">
                <div className="flex justify-between items-center mb-3">
                    <span className="text-stone-500 text-sm">Total</span>
                    <span className="text-2xl font-bold text-stone-900">
                        <span className="text-sm text-stone-400 font-normal mr-1">Rp</span>
                        {total.toLocaleString('id-ID')}
                    </span>
                </div>

                <button
                    onClick={onCheckout}
                    disabled={items.length === 0 || isProcessing}
                    className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    {isProcessing ? (
                        <>Memproses...</>
                    ) : (
                        <>
                            <ShoppingBag size={18} />
                            Bayar Sekarang
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}

function ShoppingCartIcon({ className }: { className?: string }) {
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
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </svg>
    )
}
