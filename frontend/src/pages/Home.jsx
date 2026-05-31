import React, { useState, useEffect } from 'react';
import axios from '../utils/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Clock } from 'lucide-react';

// Components
import HeroSection from '../components/HeroSection';
import StatsSection from '../components/StatsSection';
import MenfessCard from '../components/MenfessCard';
import FloatingMenfess from '../components/FloatingMenfess';

const Home = () => {
    const [menfesses, setMenfesses] = useState([]);
    const [stats, setStats] = useState({ total: 0 });
    const [isFormOpen, setIsFormOpen] = useState(false);

    const fetchMenfesses = async () => {
        try {
            const response = await axios.get('/api/menfesses');
            setMenfesses(response.data);
            setStats({ total: response.data.length });
        } catch (error) {
            console.error("Gagal mengambil data menfess", error);
        }
    };

    useEffect(() => {
        fetchMenfesses();
        const interval = setInterval(fetchMenfesses, 15000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-[#FDF9F6] text-brown-900 font-sans selection:bg-brown-200 selection:text-brown-900 pb-24 overflow-x-hidden">
            {/* Ambient Backgrounds */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-orange-100 rounded-full mix-blend-multiply filter blur-[100px] opacity-70 animate-blob"></div>
                <div className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] bg-brown-200 rounded-full mix-blend-multiply filter blur-[100px] opacity-50 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-[10%] left-[20%] w-[60%] h-[60%] bg-[#F2E8E5] rounded-full mix-blend-multiply filter blur-[120px] opacity-80 animate-blob animation-delay-4000"></div>
            </div>

            {/* Navbar */}
            <nav className="fixed w-full top-0 z-50 backdrop-blur-2xl bg-[#FDF9F6]/60 border-b border-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-3 cursor-pointer group"
                        >
                            <img src="/logo.png" alt="Menfess UNBIN Logo" className="h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-sm" />
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center"
                        >
                            <span className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-bold text-brown-800 bg-white border-2 border-brown-100 rounded-full shadow-sm hover:border-brown-300 transition-colors">
                                Total {stats.total} Pesan
                            </span>
                        </motion.div>
                    </div>
                </div>
            </nav>

            <main className="relative z-10 pt-16">
                <HeroSection onOpenForm={() => setIsFormOpen(true)} />
                <StatsSection count={stats.total} />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-center">

                        {/* Timeline Column - Centered */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3, duration: 0.6 }}
                            className="w-full max-w-3xl"
                            id="timeline"
                        >
                            <div className="flex items-center justify-between mb-8 pb-4 border-b-2 border-brown-100/50">
                                <h2 className="text-3xl font-extrabold flex items-center text-brown-800">
                                    <div className="bg-brown-100 p-2.5 rounded-2xl mr-4">
                                        <Clock className="text-brown-600" size={24} />
                                    </div>
                                    Timeline
                                </h2>
                                <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full border border-brown-100 shadow-sm">
                                    <span className="relative flex h-3 w-3">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                    </span>
                                    <span className="text-sm font-bold text-brown-700">Live Updates</span>
                                </div>
                            </div>

                            <div className="space-y-8 relative">
                                {/* Connecting Line */}
                                <div className="absolute left-8 sm:left-12 top-0 bottom-0 w-0.5 bg-gradient-to-b from-brown-200 via-brown-100 to-transparent -z-10 hidden sm:block"></div>

                                <AnimatePresence mode="popLayout">
                                    {menfesses.length > 0 ? (
                                        menfesses.map((m, index) => (
                                            <div key={m.id} className="relative">
                                                {/* Timeline Node */}
                                                <div className="absolute left-8 top-10 w-3 h-3 bg-brown-400 rounded-full border-4 border-white shadow-sm -translate-x-1.5 hidden sm:block z-10 transition-transform duration-300 hover:scale-150 cursor-pointer"></div>

                                                <div className="sm:ml-12 lg:ml-8 xl:ml-12 pl-0 sm:pl-4">
                                                    <MenfessCard m={m} index={index} />
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="text-center py-24 px-6 bg-white/60 backdrop-blur-md rounded-[3rem] border-2 border-brown-100 border-dashed"
                                        >
                                            <div className="w-24 h-24 bg-gradient-to-br from-brown-100 to-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-white">
                                                <Mail size={40} className="text-brown-400" />
                                            </div>
                                            <h3 className="text-3xl font-black text-brown-800 mb-3 tracking-tight">Gak Ada Menfess</h3>
                                            <p className="text-brown-500 text-lg max-w-sm mx-auto font-medium">gasin aja buat menfess lo sekarang.</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Sponsor Section */}
                <div className="mt-16 pb-8 w-full flex flex-col items-center justify-center opacity-80 hover:opacity-100 transition-opacity">
                    <p className="text-sm text-brown-500 font-semibold mb-3 uppercase tracking-wider">Sponsored by</p>
                    <img src="/yeome.png" alt="Yeome Sponsor" className="h-10 sm:h-12 md:h-14 object-contain hover:scale-105 transition-transform duration-300 drop-shadow-sm" />
                </div>

            </main>

            <FloatingMenfess
                isOpen={isFormOpen}
                setIsOpen={setIsFormOpen}
                onSendSuccess={fetchMenfesses}
            />
        </div>
    );
};

export default Home;
