import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';
import MenfessForm from './MenfessForm';

const FloatingMenfess = ({ onSendSuccess, isOpen, setIsOpen }) => {

    return (
        <>
            {/* Modal Overlay & Form */}
            <AnimatePresence>
                {isOpen && (
                    <div
                        className="fixed inset-0 z-[60] overflow-y-auto bg-brown-900/40 backdrop-blur-sm"
                        onClick={() => setIsOpen(false)}
                    >
                        <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                className="relative w-full max-w-lg rounded-[2.5rem] bg-transparent my-auto text-left"
                                onClick={(e) => e.stopPropagation()}
                                style={{ msOverflowStyle: 'none', scrollbarWidth: 'none' }}
                            >
                                <style>{`
                                    .hide-scrollbar::-webkit-scrollbar {
                                        display: none;
                                    }
                                `}</style>

                                {/* Close Button wrapped so it sits on top of the form */}
                                <div className="absolute top-4 right-4 z-50">
                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="bg-white/80 hover:bg-white text-brown-800 p-2 rounded-full shadow-md backdrop-blur-sm transition-all"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="hide-scrollbar">
                                    <MenfessForm onSendSuccess={() => {
                                        if (onSendSuccess) onSendSuccess();
                                        // Tutup otomatis setelah 2 detik
                                        setTimeout(() => setIsOpen(false), 2000);
                                    }} />
                                </div>
                            </motion.div>
                        </div>
                    </div>
                )}
            </AnimatePresence>

            {/* Bubble Button */}
            <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 w-16 h-16 bg-gradient-to-br from-brown-800 to-brown-600 rounded-full shadow-2xl flex items-center justify-center text-white cursor-pointer group hover:shadow-brown-900/40 transition-shadow"
            >
                <div className="absolute inset-0 bg-white/20 rounded-full animate-ping opacity-75"></div>
                <MessageCircle size={32} className="relative z-10 group-hover:scale-110 transition-transform" />
            </motion.button>
        </>
    );
};

export default FloatingMenfess;
