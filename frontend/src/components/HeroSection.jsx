import React from 'react';
import { motion } from 'framer-motion';

const HeroSection = ({ onOpenForm }) => {
    return (
        <div className="relative pt-20 pb-16 sm:pt-24 sm:pb-20 lg:pb-24 overflow-hidden text-center z-10">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative"
            >
                {/* Decorative Elements */}
                <div className="absolute top-0 left-1/4 w-12 h-12 bg-brown-300 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-blob"></div>
                <div className="absolute top-10 right-1/4 w-16 h-16 bg-orange-200 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-blob animation-delay-2000"></div>

                <span className="inline-block py-1.5 px-4 rounded-full bg-brown-100 text-brown-800 text-sm font-bold tracking-wide mb-6 border border-brown-200 shadow-sm">
                    Rahasia Terjamin 100%
                </span>

                <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brown-900 via-brown-700 to-brown-500 tracking-tight leading-tight mb-6">
                    UNBINFESS <br className="hidden sm:block" />

                </h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="mt-6 text-lg sm:text-xl md:text-2xl text-brown-600 max-w-2xl mx-auto font-medium"
                >
                    Platform aman untuk menyampaikan pesan lo.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                    className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center"
                >
                    <button
                        onClick={onOpenForm}
                        className="px-8 py-4 bg-brown-800 text-white font-bold rounded-full hover:bg-brown-900 transition-all duration-300 shadow-[0_0_20px_rgba(72,51,42,0.4)] hover:shadow-[0_0_30px_rgba(72,51,42,0.6)] hover:-translate-y-1 active:scale-95 w-full sm:w-auto text-center"
                    >
                        Mulai Tulis Menfess
                    </button>
                    <a href="#timeline" className="px-8 py-4 bg-white text-brown-800 font-bold rounded-full border-2 border-brown-200 hover:border-brown-400 hover:bg-brown-50 transition-all duration-300 active:scale-95 w-full sm:w-auto text-center">
                        Lihat Timeline
                    </a>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default HeroSection;
