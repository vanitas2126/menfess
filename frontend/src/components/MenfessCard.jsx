import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote, Clock, User, Image as ImageIcon, X } from 'lucide-react';

const MenfessCard = ({ m, index }) => {
    const [selectedImage, setSelectedImage] = useState(null);

    // Provide robust parsing if backend returns a stringified JSON occasionally.
    // In our backend it's casted to array, so it should be an array already.
    const imagePaths = Array.isArray(m.image_paths) ? m.image_paths : (m.image_paths ? JSON.parse(m.image_paths) : []);

    return (
        <>
            <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                    delay: index * 0.05 < 0.5 ? index * 0.05 : 0
                }}
                className="bg-white/80 backdrop-blur-xl p-6 sm:p-8 rounded-[2.5rem] shadow-xl shadow-brown-900/5 border border-white/50 hover:shadow-2xl hover:border-brown-200 transition-all duration-500 group relative overflow-hidden"
            >
                <Quote size={100} className="absolute -top-6 -right-6 text-brown-50 opacity-60 transform rotate-12 transition-transform duration-700 group-hover:-rotate-6 group-hover:scale-110 pointer-events-none" />

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                        <div className="bg-gradient-to-r from-orange-50 to-brown-50 px-4 py-2 rounded-2xl border border-brown-100 shadow-sm flex flex-col">
                            <span className="text-[10px] font-bold text-brown-400 uppercase tracking-wider mb-0.5">Target</span>
                            <span className="text-sm font-black text-brown-800">
                                {m.to}
                            </span>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-xs font-bold text-brown-400 flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-50">
                                <Clock size={12} />
                                {new Date(m.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-brown-300 to-transparent rounded-full"></div>
                        <div className="pl-5 py-2 mb-4">
                            <p className="text-brown-800 text-lg sm:text-xl leading-relaxed whitespace-pre-wrap break-words break-all font-medium font-serif italic">
                                "{m.message}"
                            </p>
                        </div>
                    </div>

                    {imagePaths && imagePaths.length > 0 && (
                        <div className={`mb-6 grid gap-2 ${imagePaths.length === 1 ? 'grid-cols-1' : imagePaths.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
                            {imagePaths.map((path, idx) => (
                                <div 
                                    key={idx}
                                    className={`relative rounded-2xl overflow-hidden border border-brown-100 shadow-sm cursor-pointer group/img ${imagePaths.length === 1 ? 'h-48 sm:h-64' : 'aspect-square'}`}
                                    onClick={() => setSelectedImage(path)}
                                >
                                    <img 
                                        src={`http://localhost:8000/storage/${path}`}
                                        alt={`Menfess attachment ${idx + 1}`} 
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-105"
                                        onError={(e) => {
                                            if (e.target.src.includes('localhost')) {
                                                e.target.src = `/storage/${path}`;
                                            }
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                                        <div className="bg-white/90 backdrop-blur-sm text-brown-800 p-2 rounded-full font-bold text-sm shadow-lg">
                                            <ImageIcon size={18} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex justify-start items-center pt-4 border-t border-brown-100/50">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brown-200 to-brown-100 flex items-center justify-center text-brown-700 shadow-inner border border-white">
                                <User size={18} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-brown-400 uppercase tracking-wider mb-0.5">Dari</span>
                                <span className="text-sm font-bold text-brown-600">
                                    {m.from || 'Seseorang (Anonim)'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Image Modal */}
            <AnimatePresence>
                {selectedImage && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedImage(null)}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-8"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative max-w-4xl w-full max-h-[90vh] flex items-center justify-center"
                        >
                            <button 
                                onClick={() => setSelectedImage(null)}
                                className="fixed top-4 right-4 sm:absolute sm:-top-12 sm:-right-12 bg-white/20 hover:bg-white/30 text-white rounded-full p-2 backdrop-blur-md transition-colors z-50 shadow-lg active:scale-95"
                            >
                                <X size={24} />
                            </button>
                            <img 
                                src={`http://localhost:8000/storage/${selectedImage}`}
                                alt="Menfess attachment full" 
                                className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl object-contain bg-black/50"
                                onError={(e) => {
                                    if (e.target.src.includes('localhost')) {
                                        e.target.src = `/storage/${selectedImage}`;
                                    }
                                }}
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default MenfessCard;
