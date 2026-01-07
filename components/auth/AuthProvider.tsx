'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { isAppActivated, isSetupComplete, isPinSet, getAppConfig } from '@/lib/db';
import { PinLock } from './PinLock';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
    isUnlocked: boolean;
    lock: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
}

interface AuthProviderProps {
    children: ReactNode;
}

// Pages that don't require auth
const publicPaths = ['/activate', '/setup', '/pin-setup'];

export function AuthProvider({ children }: AuthProviderProps) {
    const router = useRouter();
    const pathname = usePathname();
    const [isLoading, setIsLoading] = useState(true);
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [showPinLock, setShowPinLock] = useState(false);

    useEffect(() => {
        checkAuthStatus();
    }, [pathname]);

    const checkAuthStatus = async () => {
        setIsLoading(true);

        try {
            // Skip auth check for public pages
            if (publicPaths.includes(pathname)) {
                setIsLoading(false);
                return;
            }

            // Check activation
            const activated = await isAppActivated();
            if (!activated) {
                router.replace('/activate');
                return;
            }

            // Check store setup
            const setupDone = await isSetupComplete();
            if (!setupDone) {
                router.replace('/setup');
                return;
            }

            // Check if PIN is set
            const pinSet = await isPinSet();
            if (!pinSet) {
                router.replace('/pin-setup');
                return;
            }

            // If all checks pass but not unlocked, show PIN lock
            if (!isUnlocked) {
                setShowPinLock(true);
            }
        } catch (err) {
            console.error('Auth check failed:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUnlock = () => {
        setIsUnlocked(true);
        setShowPinLock(false);
    };

    const lock = () => {
        setIsUnlocked(false);
        setShowPinLock(true);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-stone-100 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
            </div>
        );
    }

    // Show PIN lock if needed (and not on public pages)
    if (showPinLock && !publicPaths.includes(pathname)) {
        return <PinLock onUnlock={handleUnlock} />;
    }

    return (
        <AuthContext.Provider value={{ isUnlocked, lock }}>
            {children}
        </AuthContext.Provider>
    );
}
