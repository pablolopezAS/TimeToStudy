import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Smartphone, Apple, ChevronRight, Share, Plus } from 'lucide-react';

interface PWAInstallPromptProps {
    className?: string;
}

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ className = '' }) => {
    const [showModal, setShowModal] = useState(false);
    const [showAndroidInstructions, setShowAndroidInstructions] = useState(false);
    const [showAppleInstructions, setShowAppleInstructions] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        // Check if already installed as PWA
        if (window.matchMedia('(display-mode: standalone)').matches) {
            setIsInstalled(true);
            return;
        }

        // Check if on iOS in standalone mode
        if ((window.navigator as any).standalone === true) {
            setIsInstalled(true);
            return;
        }

        // Listen for beforeinstallprompt event (Android/Chrome)
        const handleBeforeInstallPrompt = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e as BeforeInstallPromptEvent);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        // Listen for app installed event
        const handleAppInstalled = () => {
            setIsInstalled(true);
            setDeferredPrompt(null);
            setShowModal(false);
        };

        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    const handleAndroidInstall = async () => {
        if (deferredPrompt) {
            try {
                await deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                if (outcome === 'accepted') {
                    setDeferredPrompt(null);
                    setShowModal(false);
                }
            } catch (error) {
                console.error('Error showing install prompt:', error);
                setShowAndroidInstructions(true);
            }
        } else {
            setShowAndroidInstructions(true);
        }
    };

    const handleAppleInstall = () => {
        setShowAppleInstructions(true);
    };

    const closeAllModals = () => {
        setShowModal(false);
        setShowAndroidInstructions(false);
        setShowAppleInstructions(false);
    };

    // Don't show button if already installed
    if (isInstalled) return null;

    return (
        <>
            {/* Install Button */}
            <button
                onClick={() => setShowModal(true)}
                className={`p-3 rounded-xl transition-all text-slate-400 hover:text-indigo-600 hover:bg-white/50 ${className}`}
                title="Añadir a pantalla de inicio"
            >
                <Download size={24} />
            </button>

            {/* Main Modal - Platform Selection */}
            <AnimatePresence>
                {showModal && !showAndroidInstructions && !showAppleInstructions && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[3000] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md"
                        onClick={closeAllModals}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="relative w-full max-w-sm glass rounded-[2.5rem] p-8 shadow-2xl border border-white/40"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={closeAllModals}
                                className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <div className="text-center mb-8">
                                <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    <Download size={32} />
                                </div>
                                <h2 className="text-xl font-bold text-slate-800 mb-2">Añadir a inicio</h2>
                                <p className="text-slate-500 text-sm">
                                    Instala TimeToStudy en tu dispositivo para acceso rápido
                                </p>
                            </div>

                            <div className="space-y-3">
                                <button
                                    onClick={handleAndroidInstall}
                                    className="w-full flex items-center gap-4 p-4 bg-white/60 border border-white/60 rounded-2xl hover:bg-indigo-50 transition-all group"
                                >
                                    <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
                                        <Smartphone size={24} />
                                    </div>
                                    <div className="flex-1 text-left">
                                        <p className="font-bold text-slate-800">Android</p>
                                        <p className="text-xs text-slate-500">Chrome, Edge, Samsung Internet</p>
                                    </div>
                                    <ChevronRight className="text-slate-400 group-hover:text-indigo-600 transition-colors" size={20} />
                                </button>

                                <button
                                    onClick={handleAppleInstall}
                                    className="w-full flex items-center gap-4 p-4 bg-white/60 border border-white/60 rounded-2xl hover:bg-indigo-50 transition-all group"
                                >
                                    <div className="p-3 bg-slate-100 text-slate-600 rounded-xl">
                                        <Apple size={24} />
                                    </div>
                                    <div className="flex-1 text-left">
                                        <p className="font-bold text-slate-800">Apple</p>
                                        <p className="text-xs text-slate-500">iPhone, iPad (Safari)</p>
                                    </div>
                                    <ChevronRight className="text-slate-400 group-hover:text-indigo-600 transition-colors" size={20} />
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Android Instructions Modal */}
            <AnimatePresence>
                {showAndroidInstructions && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[3000] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md"
                        onClick={closeAllModals}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="relative w-full max-w-sm glass rounded-[2.5rem] p-8 shadow-2xl border border-white/40"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={closeAllModals}
                                className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <div className="text-center mb-6">
                                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    <Smartphone size={32} />
                                </div>
                                <h2 className="text-xl font-bold text-slate-800 mb-2">Instalar en Android</h2>
                            </div>

                            <div className="space-y-4 mb-6">
                                <div className="flex items-start gap-3">
                                    <div className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold shrink-0">1</div>
                                    <p className="text-sm text-slate-600">Abre el <strong>menú del navegador</strong> (3 puntos ⋮ en la esquina superior derecha)</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold shrink-0">2</div>
                                    <p className="text-sm text-slate-600">Selecciona <strong>"Instalar aplicación"</strong> o <strong>"Añadir a pantalla de inicio"</strong></p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold shrink-0">3</div>
                                    <p className="text-sm text-slate-600">Confirma pulsando <strong>"Instalar"</strong> o <strong>"Añadir"</strong></p>
                                </div>
                            </div>

                            <button
                                onClick={closeAllModals}
                                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-sm shadow-lg hover:bg-indigo-700 transition-all active:scale-95"
                            >
                                Entendido
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Apple Instructions Modal */}
            <AnimatePresence>
                {showAppleInstructions && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[3000] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md"
                        onClick={closeAllModals}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="relative w-full max-w-sm glass rounded-[2.5rem] p-8 shadow-2xl border border-white/40"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={closeAllModals}
                                className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <div className="text-center mb-6">
                                <div className="w-16 h-16 bg-slate-100 text-slate-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    <Apple size={32} />
                                </div>
                                <h2 className="text-xl font-bold text-slate-800 mb-2">Instalar en iPhone/iPad</h2>
                                <p className="text-slate-500 text-xs">Usa Safari para instalar la aplicación</p>
                            </div>

                            <div className="space-y-4 mb-6">
                                <div className="flex items-start gap-3">
                                    <div className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold shrink-0">1</div>
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm text-slate-600">Pulsa el botón <strong>Compartir</strong></p>
                                        <div className="p-1.5 bg-blue-100 text-blue-600 rounded">
                                            <Share size={16} />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold shrink-0">2</div>
                                    <p className="text-sm text-slate-600">Desliza hacia abajo en el menú</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold shrink-0">3</div>
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm text-slate-600">Selecciona <strong>"Añadir a pantalla de inicio"</strong></p>
                                        <div className="p-1.5 bg-slate-100 text-slate-600 rounded">
                                            <Plus size={16} />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold shrink-0">4</div>
                                    <p className="text-sm text-slate-600">Pulsa <strong>"Añadir"</strong> en la esquina superior derecha</p>
                                </div>
                            </div>

                            <button
                                onClick={closeAllModals}
                                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-sm shadow-lg hover:bg-indigo-700 transition-all active:scale-95"
                            >
                                Entendido
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default PWAInstallPrompt;
