'use client';

import { useState, useEffect } from 'react';
import { ProductGrid } from '@/components/pos/ProductGrid';
import { Cart } from '@/components/pos/Cart';
import { db, Product, TransactionItem, Transaction, StoreProfile, getStoreProfile } from '@/lib/db';
import { Receipt } from '@/components/pos/Receipt';

export default function PosPage() {
  const [cartItems, setCartItems] = useState<TransactionItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);
  const [storeProfile, setStoreProfile] = useState<StoreProfile | undefined>(undefined);

  useEffect(() => {
    getStoreProfile().then(setStoreProfile);
  }, []);
  const handleAddToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, {
        productId: product.id!,
        name: product.name,
        price: product.price,
        quantity: 1
      }];
    });
  };

  // Update Quantity
  const handleUpdateQuantity = (productId: number, delta: number) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.productId === productId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      });
    });
  };

  // Remove Item
  const handleRemoveItem = (productId: number) => {
    setCartItems(prev => prev.filter(item => item.productId !== productId));
  };

  // Checkout Logic
  const handleCheckout = async () => {
    setIsProcessing(true);
    try {
      const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

      const transaction: Transaction = {
        date: new Date(),
        total,
        items: cartItems,
        paymentMethod: 'cash'
      };

      // Save Transaction
      const id = await db.transactions.add(transaction);

      // Update Stock
      for (const item of cartItems) {
        const product = await db.products.get(item.productId);
        if (product) {
          await db.products.update(item.productId, {
            stock: product.stock - item.quantity
          });
        }
      }

      // Prepare for print
      setLastTransaction({ ...transaction, id: Number(id) });
      setCartItems([]);

      // Trigger Print
      setTimeout(() => {
        window.print();
      }, 500);

    } catch (error) {
      console.error('Checkout failed', error);
      alert('Transaksi Gagal: ' + error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-3rem)] gap-4">
      <div className="flex-1 min-w-0">
        <div className="mb-4">
          <h1 className="text-xl font-bold text-stone-800">Kasir</h1>
          <p className="text-stone-500 text-sm">Pilih produk untuk ditambahkan ke keranjang</p>
        </div>
        <div className="h-[calc(100%-50px)]">
          <ProductGrid onAddToCart={handleAddToCart} />
        </div>
      </div>

      <div className="w-[360px] shrink-0">
        <Cart
          items={cartItems}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onCheckout={handleCheckout}
          isProcessing={isProcessing}
        />
      </div>

      {/* Hidden Receipt for Printing */}
      {lastTransaction && <Receipt transaction={lastTransaction} storeProfile={storeProfile} />}
    </div>
  );
}
