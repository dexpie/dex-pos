import { Transaction, StoreProfile } from '@/lib/db';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface ReceiptProps {
    transaction: Transaction;
    storeProfile?: StoreProfile;
}

export function Receipt({ transaction, storeProfile }: ReceiptProps) {
    const store = storeProfile || {
        storeName: 'TOKO SAYA',
        address: '',
        phone: '',
        cashierName: 'Admin'
    };

    return (
        <div className="printable-area hidden bg-white text-black font-mono text-[10px] leading-tight w-[58mm] pr-1">
            {/* Header */}
            <div className="text-center mb-2">
                <div className="font-bold text-sm uppercase mb-1">{store.storeName}</div>
                {store.address && <p>{store.address}</p>}
                {store.phone && <p>Telp: {store.phone}</p>}
            </div>

            {/* Meta */}
            <div className="border-b border-black border-dashed pb-1 mb-1">
                <div className="flex justify-between">
                    <span>Tgl : {format(transaction.date, 'dd/MM/yy H:mm', { locale: id })}</span>
                </div>
                <div className="flex justify-between">
                    <span>No  : #{transaction.id}</span>
                    <span>Kasir: {store.cashierName}</span>
                </div>
            </div>

            {/* Items */}
            <div className="border-b border-black border-dashed pb-1 mb-1 space-y-1">
                {transaction.items.map((item, idx) => (
                    <div key={idx} className="flex flex-col">
                        <span className="truncate">{item.name}</span>
                        <div className="flex justify-between pl-2">
                            <span>{item.quantity} x {item.price.toLocaleString('id-ID')}</span>
                            <span>{(item.quantity * item.price).toLocaleString('id-ID')}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Totals */}
            <div className="space-y-1 mb-2">
                <div className="flex justify-between font-bold text-xs uppercase">
                    <span>Total</span>
                    <span>Rp {transaction.total.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                    <span>Tunai</span>
                    <span>Rp {transaction.total.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                    <span>Kembali</span>
                    <span>Rp 0</span>
                </div>
            </div>

            {/* Footer */}
            <div className="text-center border-t border-black border-dashed pt-2">
                <p className="uppercase">*** Terima Kasih ***</p>
                <p>Barang yang sudah dibeli</p>
                <p>tidak dapat ditukar/dikembalikan</p>
                <p className="mt-2 text-[8px]">Powered by DexPOS</p>
            </div>
        </div>
    );
}
