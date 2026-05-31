import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Heart, User, CheckCircle2, AlertCircle, Instagram, Image as ImageIcon, X } from 'lucide-react';
import axios from '../utils/axios';
import { Turnstile } from '@marsidev/react-turnstile';

const MenfessForm = ({ onSendSuccess }) => {
    const [formData, setFormData] = useState({ from: '', to: '', message: '' });
    const [images, setImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [status, setStatus] = useState({ type: null, message: '', isLoading: false });
    const fileInputRef = useRef(null);
    const turnstileRef = useRef(null);
    const [turnstileToken, setTurnstileToken] = useState('');
    const [honeypot, setHoneypot] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        
        if (files.length + images.length > 5) {
            setStatus({ type: 'error', message: 'Maksimal 5 foto yang diizinkan.', isLoading: false });
            return;
        }

        const validFiles = [];
        const newPreviews = [];

        files.forEach(file => {
            if (file.size > 5 * 1024 * 1024) {
                setStatus({ type: 'error', message: `Ukuran ${file.name} melebihi 5MB.`, isLoading: false });
                return;
            }
            validFiles.push(file);
            
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreviews(prev => [...prev, reader.result]);
            };
            reader.readAsDataURL(file);
        });

        setImages(prev => [...prev, ...validFiles]);
    };

    const removeImage = (indexToRemove) => {
        setImages(images.filter((_, index) => index !== indexToRemove));
        setImagePreviews(imagePreviews.filter((_, index) => index !== indexToRemove));
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!turnstileToken) {
            setStatus({ type: 'error', message: 'Mohon selesaikan validasi keamanan (Captcha) terlebih dahulu.', isLoading: false });
            return;
        }

        setStatus({ type: 'loading', message: 'Mengirim pesan rahasiamu...', isLoading: true });

        try {
            const data = new FormData();
            data.append('from', formData.from);
            data.append('to', formData.to);
            data.append('message', formData.message);
            data.append('_username_hidden', honeypot);
            data.append('cf-turnstile-response', turnstileToken);
            
            images.forEach((image) => {
                data.append('images[]', image);
            });

            await axios.post('/api/menfesses', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            
            setStatus({ type: 'success', message: 'Menfess berhasil dikirim! Menunggu disetujui admin.', isLoading: false });
            setFormData({ from: '', to: '', message: '' });
            setImages([]);
            setImagePreviews([]);
            if (fileInputRef.current) fileInputRef.current.value = '';

            if (onSendSuccess) {
                onSendSuccess();
            }

            if (turnstileRef.current) turnstileRef.current.reset();

            setTimeout(() => setStatus({ type: null, message: '', isLoading: false }), 5000);
        } catch (error) {
            console.error(error);
            let errorMessage = 'Gagal mengirim menfess. Pastikan isian sudah benar.';
            if (error.response?.status === 429) {
                errorMessage = error.response.data?.message || 'Terlalu banyak request. Tunggu beberapa saat.';
            } else if (error.response?.status === 422) {
                errorMessage = error.response.data?.message || 'Validasi gagal.';
            }
            setStatus({ type: 'error', message: errorMessage, isLoading: false });
            
            if (turnstileRef.current) turnstileRef.current.reset();
        }
    };

    return (
        <div className="bg-white/80 backdrop-blur-3xl p-6 sm:p-8 rounded-[2.5rem] shadow-2xl shadow-brown-900/10 border border-white/50 relative overflow-hidden group">
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-gradient-to-br from-brown-200/50 to-transparent rounded-full mix-blend-multiply transition-transform duration-700 group-hover:scale-125 -z-10"></div>
            <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-gradient-to-tr from-orange-100/50 to-transparent rounded-full mix-blend-multiply transition-transform duration-700 group-hover:scale-125 -z-10"></div>

            <h2 className="text-3xl font-extrabold mb-8 flex items-center text-brown-800">
                <div className="bg-gradient-to-br from-brown-100 to-white p-3 rounded-2xl mr-4 shadow-sm border border-white">
                    <Send className="text-brown-600" size={28} />
                </div>
                Tulis Pesanmu
            </h2>

            <AnimatePresence mode="wait">
                {status.type && (
                    <motion.div
                        key="status"
                        initial={{ opacity: 0, y: -10, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -10, height: 0 }}
                        className={`mb-6 p-4 rounded-2xl flex items-start text-sm font-bold border shadow-sm backdrop-blur-md ${status.type === 'success' ? 'bg-green-50/80 text-green-700 border-green-200' :
                            status.type === 'error' ? 'bg-red-50/80 text-red-700 border-red-200' :
                                'bg-brown-50/80 text-brown-700 border-brown-200'
                            }`}
                    >
                        <div className="shrink-0 mt-0.5 mr-3">
                            {status.type === 'success' && <CheckCircle2 size={18} className="text-green-500" />}
                            {status.type === 'error' && <AlertCircle size={18} className="text-red-500" />}
                            {status.type === 'loading' && (
                                <div className="animate-spin h-4 w-4 border-2 border-brown-600 rounded-full border-t-transparent mt-0.5"></div>
                            )}
                        </div>
                        <div>{status.message}</div>
                    </motion.div>
                )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="group relative flex flex-col justify-end">
                        <div className="flex items-end mb-2 ml-1 h-6">
                            <label className="block text-xs font-bold text-brown-500 uppercase tracking-widest">Dari (Opsional)</label>
                        </div>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <User size={18} className="text-brown-400 group-focus-within:text-brown-600 transition-colors" />
                            </div>
                            <input
                                type="text" name="from" value={formData.from} onChange={handleChange}
                                className="block w-full pl-12 pr-4 py-4 bg-white/60 border-2 border-brown-100 rounded-2xl text-brown-900 placeholder-brown-300 focus:outline-none focus:border-brown-400 focus:bg-white focus:ring-4 focus:ring-brown-400/10 transition-all duration-300 shadow-sm"
                                placeholder="Pecundang cinta..."
                                disabled={status.isLoading}
                            />
                        </div>
                    </div>

                    <div className="group relative flex flex-col justify-end">
                        <div className="flex justify-between items-end mb-2 ml-1 h-6">
                            <label className="block text-xs font-bold text-brown-500 uppercase tracking-widest">Untuk <span className="text-red-400">*</span></label>

                            <AnimatePresence>
                                {formData.to.startsWith('@') && formData.to.length > 1 && (
                                    <motion.a
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 10 }}
                                        href={`https://instagram.com/${formData.to.substring(1)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-1.5 text-[10px] font-bold text-pink-600 hover:text-pink-700 transition-colors bg-pink-100/80 px-2 py-0.5 rounded-full"
                                    >
                                        <Instagram size={12} />
                                        Cek Profil
                                    </motion.a>
                                )}
                            </AnimatePresence>
                        </div>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Heart size={18} className="text-brown-400 group-focus-within:text-red-400 transition-colors" />
                            </div>
                            <input
                                type="text" name="to" value={formData.to} onChange={handleChange} required
                                className="block w-full pl-12 pr-4 py-4 bg-white/60 border-2 border-brown-100 rounded-2xl text-brown-900 placeholder-brown-300 focus:outline-none focus:border-brown-400 focus:bg-white focus:ring-4 focus:ring-brown-400/10 transition-all duration-300 shadow-sm"
                                placeholder="Inisial / Nama / @username"
                                disabled={status.isLoading}
                            />
                        </div>
                    </div>
                </div>

                <div className="group relative">
                    <label className="block text-xs font-bold text-brown-500 uppercase tracking-widest mb-2 ml-1">Pesan Utama <span className="text-red-400">*</span></label>
                    <textarea
                        name="message" value={formData.message} onChange={handleChange} required rows={4}
                        className="block w-full p-5 bg-white/60 border-2 border-brown-100 rounded-2xl text-brown-900 placeholder-brown-300 focus:outline-none focus:border-brown-400 focus:bg-white focus:ring-4 focus:ring-brown-400/10 transition-all duration-300 shadow-sm resize-none"
                        placeholder="Tuliskan semua yang tak bisa kamu ucapkan langsung..."
                        disabled={status.isLoading}
                    />
                </div>

                <div className="group relative">
                    <label className="block text-xs font-bold text-brown-500 uppercase tracking-widest mb-2 ml-1">Lampirkan Foto (Opsional - Max 5)</label>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {imagePreviews.map((preview, index) => (
                            <div key={index} className="relative aspect-square rounded-2xl overflow-hidden border-2 border-brown-100 shadow-sm group/image">
                                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/image:opacity-100 transition-opacity flex items-center justify-center">
                                    <button 
                                        type="button" 
                                        onClick={() => removeImage(index)}
                                        className="bg-white text-red-500 p-2 rounded-full hover:scale-110 transition-transform shadow-lg"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                        
                        {imagePreviews.length < 5 && (
                            <div 
                                onClick={() => fileInputRef.current.click()}
                                className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-brown-200 rounded-2xl bg-white/40 hover:bg-white/70 hover:border-brown-400 transition-all cursor-pointer group-hover:shadow-sm"
                            >
                                <div className="w-10 h-10 bg-brown-100 text-brown-500 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                                    <ImageIcon size={20} />
                                </div>
                                <span className="text-xs font-medium text-brown-600 text-center px-2">Tambah Foto</span>
                            </div>
                        )}
                    </div>
                    
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageChange} 
                        accept="image/jpeg, image/png, image/jpg, image/gif" 
                        multiple
                        className="hidden" 
                        disabled={status.isLoading}
                    />
                </div>

                {/* Honeypot Field */}
                <div className="absolute opacity-0 -z-50 pointer-events-none">
                    <label htmlFor="_username_hidden">Username</label>
                    <input 
                        type="text" 
                        name="_username_hidden" 
                        id="_username_hidden" 
                        tabIndex="-1" 
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                    />
                </div>
                
                {/* Turnstile Captcha */}
                <div className="flex justify-center my-4">
                    <Turnstile 
                        ref={turnstileRef}
                        siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'} 
                        onSuccess={(token) => setTurnstileToken(token)}
                        options={{ theme: 'light' }}
                    />
                </div>

                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={status.isLoading}
                    className="w-full relative overflow-hidden group bg-gradient-to-r from-brown-800 to-brown-600 text-white font-black text-lg py-4 px-6 rounded-2xl transition-all shadow-xl shadow-brown-900/20 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    <span className="relative z-10 flex items-center justify-center gap-3">
                        {status.isLoading ? 'Menerbangkan Pesan...' : 'Kirim Menfess Sekarang'}
                        {!status.isLoading && <Send size={20} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />}
                    </span>
                    <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"></div>
                </motion.button>
            </form>
        </div>
    );
};

export default MenfessForm;
