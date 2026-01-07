'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShoppingCart, Package, History, Settings, LogOut } from 'lucide-react';
import { clsx } from 'clsx';

const menuItems = [
    { name: 'Kasir', href: '/', icon: ShoppingCart },
    { name: 'Produk', href: '/products', icon: Package },
    { name: 'Riwayat', href: '/transactions', icon: History },
    { name: 'Pengaturan', href: '/settings', icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-60 h-screen bg-stone-900 text-stone-100 flex flex-col fixed left-0 top-0">
            <div className="p-5 border-b border-stone-800">
                <h1 className="text-xl font-bold tracking-tight text-white">
                    DexPOS
                </h1>
                <p className="text-[11px] text-stone-500 mt-0.5">Sistem Kasir Offline</p>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={clsx(
                                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm',
                                isActive
                                    ? 'bg-teal-600 text-white font-medium'
                                    : 'text-stone-400 hover:bg-stone-800 hover:text-stone-200'
                            )}
                        >
                            <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                            <span>{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-3 border-t border-stone-800">
                <button className="flex items-center gap-3 px-3 py-2.5 text-stone-500 hover:text-red-400 transition-colors w-full rounded-lg hover:bg-stone-800/50 text-sm">
                    <LogOut size={18} />
                    <span>Keluar</span>
                </button>
            </div>
        </aside>
    );
}
