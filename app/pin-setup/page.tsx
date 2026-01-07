'use client';

import { useState } from 'react';
import { db, hashPin, getAppConfig } from '@/lib/db';
import { useRouter } from 'next/navigation';
import { Lock, Check, Loader2 } from 'lucide-react';

export default function PinSetupPage() {
    const router = useRouter();
    const [pin, setPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [step, setStep] = useState<'create' | 'confirm'>('create');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handlePinInput = (value: string) => {
        const numericValue = value.replace(/\D/g, '').slice(0, 4);

        if (step === 'create') {
            setPin(numericValue);
            if (numericValue.length === 4) {
                setTimeout(() => setStep('confirm'), 300);
            }
        } else {
            setConfirmPin(numericValue);
            if (numericValue.length === 4) {
                validateAndSave(numericValue);
            }
        }
    };

    const validateAndSave = async (confirmValue: string) => {
        setError('');

        if (pin !== confirmValue) {
            setError('PIN tidak cocok. Coba lagi.');
            setConfirmPin('');
            setStep('create');
            setPin('');
            return;
        }

        setIsLoading(true);

        try {
            const config = await getAppConfig();
            if (config) {
                await db.appConfig.update(config.id!, {
                    pinHash: hashPin(pin)
                });
            }

            router.push('/');
        } catch (err) {
            setError('Gagal menyimpan PIN. Coba lagi.');
        } finally {
            setIsLoading(false);
        }
    };

    const renderDots = (value: string) => {
        return (
            <div className="flex gap-4 justify-center">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className={`w-4 h-4 rounded-full transition-all ${value.length > i ? 'bg-teal-600 scale-110' : 'bg-stone-200'
                            }`}
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-xl border border-stone-200 p-8">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Lock className="w-8 h-8 text-teal-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-stone-800">
                            {step === 'create' ? 'Buat PIN' : 'Konfirmasi PIN'}
                        </h1>
                        <p className="text-stone-500 mt-2 text-sm">
                            {step === 'create'
                                ? 'PIN 4 digit untuk mengunci aplikasi'
                                : 'Masukkan PIN yang sama untuk konfirmasi'}
                        </p>
                    </div>

                    <div className="space-y-6">
                        <div className="py-4">
                            {renderDots(step === 'create' ? pin : confirmPin)}
                        </div>

                        <input
                            type="tel"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={step === 'create' ? pin : confirmPin}
                            onChange={(e) => handlePinInput(e.target.value)}
                            className="opacity-0 absolute pointer-events-none"
                            autoFocus
                        />

                        {/* Number Pad */}
                        <div className="grid grid-cols-3 gap-3">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, 'back'].map((num, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => {
                                        if (num === 'back') {
                                            if (step === 'create') {
                                                setPin(pin.slice(0, -1));
                                            } else {
                                                setConfirmPin(confirmPin.slice(0, -1));
                                            }
                                        } else if (num !== null) {
                                            handlePinInput((step === 'create' ? pin : confirmPin) + num);
                                        }
                                    }}
                                    disabled={num === null || isLoading}
                                    className={`py-4 text-xl font-semibold rounded-lg transition-colors ${num === null
                                            ? 'invisible'
                                            : num === 'back'
                                                ? 'text-stone-500 hover:bg-stone-100'
                                                : 'bg-stone-50 hover:bg-stone-100 text-stone-800'
                                        }`}
                                >
                                    {num === 'back' ? '⌫' : num}
                                </button>
                            ))}
                        </div>

                        {error && (
                            <p className="text-red-500 text-sm text-center">{error}</p>
                        )}

                        {isLoading && (
                            <div className="flex items-center justify-center gap-2 text-teal-600">
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Menyimpan...</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
