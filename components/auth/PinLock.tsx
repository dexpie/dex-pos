'use client';

import { useState } from 'react';
import { hashPin, getAppConfig } from '@/lib/db';
import { Lock, Loader2 } from 'lucide-react';

interface PinLockProps {
    onUnlock: () => void;
}

export function PinLock({ onUnlock }: PinLockProps) {
    const [pin, setPin] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handlePinInput = async (value: string) => {
        const numericValue = value.replace(/\D/g, '').slice(0, 4);
        setPin(numericValue);
        setError('');

        if (numericValue.length === 4) {
            setIsLoading(true);
            try {
                const config = await getAppConfig();
                if (config && hashPin(numericValue) === config.pinHash) {
                    onUnlock();
                } else {
                    setError('PIN salah');
                    setPin('');
                }
            } catch (err) {
                setError('Error. Coba lagi.');
                setPin('');
            } finally {
                setIsLoading(false);
            }
        }
    };

    const renderDots = () => {
        return (
            <div className="flex gap-4 justify-center">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className={`w-4 h-4 rounded-full transition-all ${pin.length > i ? 'bg-teal-600 scale-110' : 'bg-stone-300'
                            }`}
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-stone-900 flex items-center justify-center p-6 z-50">
            <div className="w-full max-w-xs">
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-stone-800 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock className="w-10 h-10 text-teal-500" />
                    </div>
                    <h1 className="text-xl font-bold text-white">DexPOS</h1>
                    <p className="text-stone-400 mt-2 text-sm">Masukkan PIN untuk membuka</p>
                </div>

                <div className="space-y-6">
                    <div className="py-4">
                        {renderDots()}
                    </div>

                    {/* Number Pad */}
                    <div className="grid grid-cols-3 gap-3">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, 'back'].map((num, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    if (num === 'back') {
                                        setPin(pin.slice(0, -1));
                                    } else if (num !== null) {
                                        handlePinInput(pin + num);
                                    }
                                }}
                                disabled={num === null || isLoading}
                                className={`py-4 text-xl font-semibold rounded-lg transition-colors ${num === null
                                        ? 'invisible'
                                        : num === 'back'
                                            ? 'text-stone-400 hover:bg-stone-800'
                                            : 'bg-stone-800 hover:bg-stone-700 text-white'
                                    }`}
                            >
                                {num === 'back' ? '⌫' : num}
                            </button>
                        ))}
                    </div>

                    {error && (
                        <p className="text-red-400 text-sm text-center animate-pulse">{error}</p>
                    )}

                    {isLoading && (
                        <div className="flex items-center justify-center gap-2 text-teal-500">
                            <Loader2 className="w-5 h-5 animate-spin" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
