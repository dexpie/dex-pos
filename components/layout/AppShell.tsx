'use client';

import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { ReactNode } from 'react';

interface AppShellProps {
    children: ReactNode;
}

// Pages that should not show sidebar
const noSidebarPaths = ['/activate', '/setup', '/pin-setup'];

export function AppShell({ children }: AppShellProps) {
    const pathname = usePathname();
    const showSidebar = !noSidebarPaths.includes(pathname);

    if (!showSidebar) {
        return <>{children}</>;
    }

    return (
        <>
            <Sidebar />
            <main className="ml-60 min-h-screen p-6">
                {children}
            </main>
        </>
    );
}
