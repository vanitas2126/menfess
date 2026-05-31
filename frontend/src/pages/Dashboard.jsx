import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axios';
import html2canvas from 'html2canvas';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Image as ImageIcon, X, CheckCircle2, AlertCircle, Info,
    Download, Trash2, Check, X as XIcon, Search, LayoutGrid,
    List, ChevronLeft, ChevronRight, Send, Clock, ShieldCheck,
    LogOut, Filter
} from 'lucide-react';

const ITEMS_PER_PAGE = 12;

// ─── Mini Stat Pill ───────────────────────────────────────────────────────
const MiniStat = ({ icon: Icon, label, count, color }) => (
    <div
        className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl transition-all duration-300 hover:scale-[1.03] cursor-default"
        style={{
            background: color.bg,
            border: `1px solid ${color.border}`,
        }}
    >
        <Icon size={15} style={{ color: color.icon }} strokeWidth={2.4} />
        <span className="text-xs font-bold hidden sm:inline" style={{ color: color.text }}>{label}</span>
        <span
            className="text-sm font-black min-w-[20px] text-center"
            style={{ color: color.icon }}
        >
            {count}
        </span>
    </div>
);

// ─── Status Badge ─────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
    const styles = {
        approved: {
            bg: 'rgba(220,252,231,0.9)',
            text: '#166534',
            border: '#bbf7d0',
            label: 'APPROVED',
        },
        rejected: {
            bg: 'rgba(254,226,226,0.9)',
            text: '#991b1b',
            border: '#fecaca',
            label: 'REJECTED',
        },
        pending: {
            bg: 'rgba(254,249,195,0.9)',
            text: '#854d0e',
            border: '#fef08a',
            label: 'PENDING',
        },
    };
    const s = styles[status] || styles.pending;

    return (
        <span
            className="px-3 py-1 text-[10px] font-black rounded-full uppercase tracking-widest"
            style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}
        >
            {s.label}
        </span>
    );
};

// ─── Pagination ───────────────────────────────────────────────────────────
const Pagination = ({ currentPage, totalPages, onPageChange, totalItems, itemsPerPage }) => {
    const getPages = () => {
        const pages = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            if (currentPage > 3) pages.push('...');
            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);
            for (let i = start; i <= end; i++) pages.push(i);
            if (currentPage < totalPages - 2) pages.push('...');
            pages.push(totalPages);
        }
        return pages;
    };

    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    if (totalPages <= 1) return null;

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-5 border-t border-brown-100/60">
            <span className="text-xs font-bold text-brown-400 tracking-wide">
                Menampilkan <span className="text-brown-700">{startItem}–{endItem}</span> dari <span className="text-brown-700">{totalItems}</span> menfess
            </span>
            <div className="flex items-center gap-1.5">
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 rounded-xl text-brown-500 hover:bg-brown-50 hover:text-brown-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
                >
                    <ChevronLeft size={18} />
                </button>

                {getPages().map((page, i) =>
                    page === '...' ? (
                        <span key={`e-${i}`} className="px-2 text-brown-300 text-sm font-bold select-none">…</span>
                    ) : (
                        <button
                            key={page}
                            onClick={() => onPageChange(page)}
                            className={`min-w-[36px] h-9 rounded-xl text-sm font-bold transition-all duration-200 cursor-pointer
                                ${currentPage === page
                                    ? 'bg-brown-800 text-white shadow-md shadow-brown-800/20'
                                    : 'text-brown-500 hover:bg-brown-50 hover:text-brown-700'
                                }`}
                        >
                            {page}
                        </button>
                    )
                )}

                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-xl text-brown-500 hover:bg-brown-50 hover:text-brown-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
                >
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>
    );
};

// ─── Card View Item ───────────────────────────────────────────────────────
const CardItem = ({ m, onApprove, onReject, onDownload, onDelete, onImageClick }) => (
    <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
        className="bg-[#FDF9F6] p-6 rounded-3xl border border-brown-100 shadow-sm flex flex-col relative group hover:shadow-md hover:border-brown-200 transition-all duration-300"
    >
        {/* Status Badge Top Right */}
        <div className="absolute top-6 right-6">
            <StatusBadge status={m.status} />
        </div>

        <div className="text-sm font-bold text-brown-400 mb-4">#{m.id}</div>

        <div className="flex flex-col gap-4 mb-6 flex-grow">
            <div>
                <div className="text-[10px] font-bold text-brown-400 uppercase tracking-widest mb-1">Dari</div>
                <div className="text-base font-bold text-brown-800">{m.from || '- Anonim -'}</div>
            </div>
            <div>
                <div className="text-[10px] font-bold text-brown-400 uppercase tracking-widest mb-1">Target (To)</div>
                <div className="text-base font-black text-brown-900 bg-white border border-brown-100 px-3 py-1.5 rounded-xl inline-block">{m.to}</div>
            </div>
            <div>
                <div className="text-[10px] font-bold text-brown-400 uppercase tracking-widest mb-1">Message Body</div>
                <div className="text-sm font-medium text-brown-700 bg-white p-4 rounded-2xl border border-brown-100 italic break-words break-all leading-relaxed relative">
                    <span className="text-brown-200 text-2xl font-serif absolute top-1 left-2">"</span>
                    <span className="pl-4 relative z-10">{m.message}</span>
                </div>
                {m.image_paths && (Array.isArray(m.image_paths) ? m.image_paths : JSON.parse(m.image_paths || '[]')).length > 0 && (
                    <div className="flex gap-2 mt-3 flex-wrap">
                        {(Array.isArray(m.image_paths) ? m.image_paths : JSON.parse(m.image_paths || '[]')).map((path, idx) => (
                            <div
                                key={idx}
                                className="relative w-14 h-14 rounded-xl overflow-hidden border border-brown-200 cursor-pointer active:scale-95 transition-transform group/img"
                                onClick={() => onImageClick(path)}
                            >
                                <img
                                    src={`http://localhost:8000/storage/${path}`}
                                    alt="Preview"
                                    className="w-full h-full object-cover transition-transform group-hover/img:scale-110"
                                    onError={(e) => {
                                        if (e.target.src.includes('localhost')) {
                                            e.target.src = `/storage/${path}`;
                                        }
                                    }}
                                />
                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity">
                                    <ImageIcon size={16} className="text-white" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 mt-auto pt-4 border-t border-brown-100/60">
            <div className="grid grid-cols-2 gap-3">
                {m.status !== 'approved' && (
                    <button onClick={() => onApprove(m.id)} className={`flex items-center justify-center gap-1.5 active:scale-95 text-sm font-bold bg-green-500 hover:bg-green-600 text-white py-2.5 rounded-xl transition-all shadow-sm shadow-green-500/20 cursor-pointer ${m.status === 'rejected' ? 'col-span-2' : ''}`}>
                        <Check size={16} /> Approve
                    </button>
                )}
                {m.status !== 'rejected' && (
                    <button onClick={() => onReject(m.id)} className={`flex items-center justify-center gap-1.5 active:scale-95 text-sm font-bold bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl transition-all shadow-sm shadow-red-500/20 cursor-pointer ${m.status === 'approved' ? 'col-span-2' : ''}`}>
                        <XIcon size={16} /> Reject
                    </button>
                )}
            </div>
            <div className="grid grid-cols-2 gap-3">
                <button onClick={() => onDownload(m)} className="flex items-center justify-center gap-1.5 active:scale-95 text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 py-2 rounded-xl transition-all cursor-pointer">
                    <Download size={14} /> Download
                </button>
                <button onClick={() => onDelete(m.id)} className="flex items-center justify-center gap-1.5 active:scale-95 text-xs font-bold bg-white hover:bg-red-50 text-red-600 border border-red-200 py-2 rounded-xl transition-all cursor-pointer">
                    <Trash2 size={14} /> Hapus
                </button>
            </div>
        </div>
    </motion.div>
);

// ─── Table View ───────────────────────────────────────────────────────────
const TableView = ({ items, onApprove, onReject, onDownload, onDelete, onImageClick }) => (
    <div className="overflow-x-auto dashboard-table-scroll">
        <table className="w-full text-left">
            <thead>
                <tr className="border-b-2 border-brown-100">
                    <th className="px-4 py-3.5 text-[10px] font-black text-brown-400 uppercase tracking-widest">ID</th>
                    <th className="px-4 py-3.5 text-[10px] font-black text-brown-400 uppercase tracking-widest">Status</th>
                    <th className="px-4 py-3.5 text-[10px] font-black text-brown-400 uppercase tracking-widest">Dari</th>
                    <th className="px-4 py-3.5 text-[10px] font-black text-brown-400 uppercase tracking-widest">Target</th>
                    <th className="px-4 py-3.5 text-[10px] font-black text-brown-400 uppercase tracking-widest min-w-[250px]">Pesan</th>
                    <th className="px-4 py-3.5 text-[10px] font-black text-brown-400 uppercase tracking-widest">Gambar</th>
                    <th className="px-4 py-3.5 text-[10px] font-black text-brown-400 uppercase tracking-widest text-right">Aksi</th>
                </tr>
            </thead>
            <tbody>
                {items.map((m) => {
                    const images = Array.isArray(m.image_paths) ? m.image_paths : JSON.parse(m.image_paths || '[]');
                    return (
                        <tr
                            key={m.id}
                            className="border-b border-brown-50 hover:bg-brown-50/50 transition-colors duration-200 group"
                        >
                            <td className="px-4 py-4 text-sm font-bold text-brown-400">#{m.id}</td>
                            <td className="px-4 py-4">
                                <StatusBadge status={m.status} />
                            </td>
                            <td className="px-4 py-4 text-sm font-medium text-brown-700 max-w-[120px] truncate">{m.from || 'Anonim'}</td>
                            <td className="px-4 py-4">
                                <span className="text-sm font-black text-brown-900 bg-white border border-brown-100 px-2.5 py-1 rounded-lg inline-block">{m.to}</span>
                            </td>
                            <td className="px-4 py-4 text-sm text-brown-700 max-w-[300px]">
                                <p className="truncate italic" title={m.message}>"{m.message}"</p>
                            </td>
                            <td className="px-4 py-4">
                                {images.length > 0 ? (
                                    <div className="flex gap-1.5">
                                        {images.slice(0, 3).map((path, idx) => (
                                            <div
                                                key={idx}
                                                className="w-9 h-9 rounded-lg overflow-hidden border border-brown-200 cursor-pointer hover:scale-110 transition-transform"
                                                onClick={() => onImageClick(path)}
                                            >
                                                <img
                                                    src={`http://localhost:8000/storage/${path}`}
                                                    alt="Preview"
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        if (e.target.src.includes('localhost')) e.target.src = `/storage/${path}`;
                                                    }}
                                                />
                                            </div>
                                        ))}
                                        {images.length > 3 && (
                                            <span className="text-[10px] font-bold text-brown-400 self-center">+{images.length - 3}</span>
                                        )}
                                    </div>
                                ) : (
                                    <span className="text-xs text-brown-300">—</span>
                                )}
                            </td>
                            <td className="px-4 py-4">
                                <div className="flex items-center justify-end gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                                    {m.status !== 'approved' && (
                                        <button
                                            onClick={() => onApprove(m.id)}
                                            className="p-2 rounded-xl bg-green-50 text-green-600 hover:bg-green-100 transition-colors cursor-pointer active:scale-90"
                                            title="Approve"
                                        >
                                            <Check size={14} />
                                        </button>
                                    )}
                                    {m.status !== 'rejected' && (
                                        <button
                                            onClick={() => onReject(m.id)}
                                            className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors cursor-pointer active:scale-90"
                                            title="Reject"
                                        >
                                            <XIcon size={14} />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => onDownload(m)}
                                        className="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer active:scale-90"
                                        title="Download"
                                    >
                                        <Download size={14} />
                                    </button>
                                    <button
                                        onClick={() => onDelete(m.id)}
                                        className="p-2 rounded-xl bg-white text-red-500 hover:bg-red-50 border border-red-100 transition-colors cursor-pointer active:scale-90"
                                        title="Hapus"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    </div>
);

// ─── Main Dashboard ───────────────────────────────────────────────────────
const Dashboard = () => {
    const [menfesses, setMenfesses] = useState([]);
    const [downloadingId, setDownloadingId] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);
    const [activeTab, setActiveTab] = useState('all');
    const [toast, setToast] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [viewMode, setViewMode] = useState('card'); // 'card' | 'table'
    const cardRef = useRef(null);
    const navigate = useNavigate();

    const fetchAllMenfesses = async () => {
        try {
            const response = await axios.get('/api/admin/menfesses');
            setMenfesses(response.data);
        } catch (error) {
            showToast("Gagal mengambil data menfess", "error");
        }
    };

    useEffect(() => {
        fetchAllMenfesses();
    }, []);

    // Reset page when filter/search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, searchQuery]);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const updateStatus = async (id, status) => {
        try {
            await axios.patch(`/api/admin/menfesses/${id}/status`, { status });
            setMenfesses(menfesses.map(m => m.id === id ? { ...m, status } : m));
            showToast(`Status berhasil diubah menjadi ${status.toUpperCase()}`, 'success');
        } catch (error) {
            showToast('Gagal memperbarui status', 'error');
        }
    };

    const deleteMenfess = async (id) => {
        if (!window.confirm("Aksi tidak dapat dibatalkan. Yakin hapus permanen?")) return;
        try {
            await axios.delete(`/api/admin/menfesses/${id}`);
            setMenfesses(menfesses.filter(m => m.id !== id));
            showToast('Menfess berhasil dihapus', 'success');
        } catch (error) {
            showToast('Gagal menghapus menfess', 'error');
        }
    };

    const handleLogout = async () => {
        try {
            await axios.post('/api/logout');
            navigate('/login');
        } catch (error) {
            showToast('Gagal logout', 'error');
        }
    };

    const handleDownload = (menfess) => {
        setDownloadingId(menfess.id);
        showToast('Menyiapkan gambar...', 'info');

        setTimeout(async () => {
            if (!cardRef.current) {
                setDownloadingId(null);
                return;
            }
            try {
                const canvas = await html2canvas(cardRef.current, {
                    backgroundColor: null,
                    scale: 2,
                });
                const dataUrl = canvas.toDataURL('image/png');
                const link = document.createElement('a');
                link.download = `menfess-${menfess.id}.png`;
                link.href = dataUrl;
                link.click();
                showToast('Gambar berhasil diunduh', 'success');
            } catch (error) {
                showToast("Gagal membuat gambar menfess", 'error');
            } finally {
                setDownloadingId(null);
            }
        }, 300);
    };

    // ─── Derived data ─────────────────────────────────────────────────────
    const statusCounts = useMemo(() => ({
        all: menfesses.length,
        pending: menfesses.filter(m => m.status === 'pending').length,
        approved: menfesses.filter(m => m.status === 'approved').length,
        rejected: menfesses.filter(m => m.status === 'rejected').length,
    }), [menfesses]);

    const filteredMenfesses = useMemo(() => {
        let result = menfesses;

        // Tab filter
        if (activeTab !== 'all') {
            result = result.filter(m => m.status === activeTab);
        }

        // Search filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(m =>
                (m.message && m.message.toLowerCase().includes(q)) ||
                (m.from && m.from.toLowerCase().includes(q)) ||
                (m.to && m.to.toLowerCase().includes(q)) ||
                (m.id && String(m.id).includes(q))
            );
        }

        return result;
    }, [menfesses, activeTab, searchQuery]);

    const totalPages = Math.ceil(filteredMenfesses.length / ITEMS_PER_PAGE);
    const paginatedMenfesses = filteredMenfesses.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const tabs = [
        { id: 'all', label: 'Semua' },
        { id: 'pending', label: 'Menunggu' },
        { id: 'approved', label: 'Diterima' },
        { id: 'rejected', label: 'Ditolak' }
    ];

    const miniStats = [
        {
            icon: Send,
            label: 'Total',
            count: statusCounts.all,
            color: { bg: 'rgba(253,232,208,0.6)', border: 'rgba(251,191,133,0.3)', icon: '#C2621B', text: '#8c6353' },
        },
        {
            icon: Clock,
            label: 'Pending',
            count: statusCounts.pending,
            color: { bg: 'rgba(254,249,195,0.6)', border: 'rgba(254,240,138,0.4)', icon: '#854d0e', text: '#854d0e' },
        },
        {
            icon: CheckCircle2,
            label: 'Approved',
            count: statusCounts.approved,
            color: { bg: 'rgba(220,252,231,0.6)', border: 'rgba(187,247,208,0.4)', icon: '#166534', text: '#166534' },
        },
        {
            icon: ShieldCheck,
            label: 'Rejected',
            count: statusCounts.rejected,
            color: { bg: 'rgba(254,226,226,0.6)', border: 'rgba(254,202,202,0.4)', icon: '#991b1b', text: '#991b1b' },
        },
    ];

    // Shared action handlers for both views
    const actionHandlers = {
        onApprove: (id) => updateStatus(id, 'approved'),
        onReject: (id) => updateStatus(id, 'rejected'),
        onDownload: handleDownload,
        onDelete: deleteMenfess,
        onImageClick: setSelectedImage,
    };

    return (
        <div className="max-w-6xl mx-auto p-4 py-8 bg-[#FDF9F6] min-h-screen relative">
            {/* Custom Toast Notification */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: -50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.9 }}
                        className="fixed top-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-md font-medium border"
                        style={{
                            backgroundColor: toast.type === 'success' ? 'rgba(220, 252, 231, 0.95)' : toast.type === 'error' ? 'rgba(254, 226, 226, 0.95)' : 'rgba(219, 234, 254, 0.95)',
                            borderColor: toast.type === 'success' ? '#bbf7d0' : toast.type === 'error' ? '#fecaca' : '#bfdbfe',
                            color: toast.type === 'success' ? '#166534' : toast.type === 'error' ? '#991b1b' : '#1e40af'
                        }}
                    >
                        {toast.type === 'success' && <CheckCircle2 size={20} />}
                        {toast.type === 'error' && <AlertCircle size={20} />}
                        {toast.type === 'info' && <Info size={20} />}
                        <span>{toast.message}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ─── Header ──────────────────────────────────────────────────── */}
            <div className="sticky top-4 z-40 flex flex-col gap-4 mb-8 bg-white/80 backdrop-blur-md p-5 sm:p-6 rounded-[2rem] shadow-sm border border-brown-100">
                {/* Title row */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-black text-brown-800 tracking-tight">Admin Dashboard</h1>
                        <p className="text-xs sm:text-sm text-brown-500 font-bold mt-1 uppercase tracking-widest">Moderasi kiriman sistem menfess.</p>
                    </div>
                    <button onClick={handleLogout} className="bg-red-50 text-red-600 px-4 py-2 sm:px-6 sm:py-2.5 rounded-xl text-sm sm:text-base font-bold hover:bg-red-100 transition-colors shadow-sm border border-red-100 block whitespace-nowrap cursor-pointer flex items-center gap-2">
                        <LogOut size={16} />
                        <span className="hidden sm:inline">Logout</span>
                    </button>
                </div>

                {/* Mini Stats Bar */}
                <div className="flex flex-wrap gap-2 pt-3 border-t border-brown-50">
                    {miniStats.map(stat => (
                        <MiniStat key={stat.label} {...stat} />
                    ))}
                </div>

                {/* Search + View Toggle + Tabs */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-brown-300" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari pesan, pengirim, target..."
                            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-brown-50/80 border border-brown-100 text-sm font-medium text-brown-800 placeholder:text-brown-300 focus:outline-none focus:ring-2 focus:ring-brown-200 focus:border-brown-200 transition-all"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-brown-300 hover:text-brown-500 cursor-pointer"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    {/* View Toggle */}
                    <div className="flex items-center bg-brown-50 rounded-xl p-1 border border-brown-100 self-start">
                        <button
                            onClick={() => setViewMode('card')}
                            className={`p-2 rounded-lg transition-all duration-200 cursor-pointer ${viewMode === 'card' ? 'bg-white shadow-sm text-brown-800' : 'text-brown-400 hover:text-brown-600'}`}
                            title="Card View"
                        >
                            <LayoutGrid size={16} />
                        </button>
                        <button
                            onClick={() => setViewMode('table')}
                            className={`p-2 rounded-lg transition-all duration-200 cursor-pointer ${viewMode === 'table' ? 'bg-white shadow-sm text-brown-800' : 'text-brown-400 hover:text-brown-600'}`}
                            title="Table View"
                        >
                            <List size={16} />
                        </button>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-300 cursor-pointer ${activeTab === tab.id
                                ? 'bg-brown-800 text-white shadow-md'
                                : 'bg-brown-50 text-brown-600 hover:bg-brown-100'}`}
                        >
                            {tab.label}
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${activeTab === tab.id ? 'bg-white/20' : 'bg-white/60'}`}>
                                {statusCounts[tab.id]}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* ─── Content Area ─────────────────────────────────────────── */}
            <div className="bg-white rounded-[2rem] shadow-sm border border-brown-100 overflow-hidden min-h-[50vh]">
                {filteredMenfesses.length > 0 ? (
                    <>
                        {viewMode === 'card' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                                <AnimatePresence>
                                    {paginatedMenfesses.map((m) => (
                                        <CardItem key={m.id} m={m} {...actionHandlers} />
                                    ))}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <TableView items={paginatedMenfesses} {...actionHandlers} />
                        )}

                        {/* Pagination */}
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            totalItems={filteredMenfesses.length}
                            itemsPerPage={ITEMS_PER_PAGE}
                        />
                    </>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-12 text-center flex flex-col items-center justify-center min-h-[50vh]"
                    >
                        <div className="w-20 h-20 bg-gradient-to-br from-brown-50 to-brown-100 rounded-full flex items-center justify-center mb-5 shadow-inner">
                            {searchQuery ? <Search className="text-brown-300" size={36} /> : <Info className="text-brown-300" size={36} />}
                        </div>
                        <h3 className="text-xl font-black text-brown-800 mb-2">
                            {searchQuery ? 'Tidak Ditemukan' : 'Belum Ada Menfess'}
                        </h3>
                        <p className="text-brown-500 text-sm max-w-xs">
                            {searchQuery
                                ? `Tidak ada menfess yang cocok dengan "${searchQuery}". Coba kata kunci lain.`
                                : 'Tidak ada menfess yang sesuai dengan filter ini.'}
                        </p>
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="mt-4 px-5 py-2 rounded-xl bg-brown-50 text-brown-600 text-sm font-bold hover:bg-brown-100 transition-colors cursor-pointer border border-brown-100"
                            >
                                Hapus Pencarian
                            </button>
                        )}
                    </motion.div>
                )}
            </div>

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
                                className="fixed top-4 right-4 sm:absolute sm:-top-12 sm:-right-12 bg-white/20 hover:bg-white/30 text-white rounded-full p-2 backdrop-blur-md transition-colors z-50 shadow-lg active:scale-95 cursor-pointer"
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

            {/* Hidden Card layout strictly for downloading */}
            {downloadingId && (
                <div className="fixed top-[-9999px] left-[-9999px]">
                    <div ref={cardRef} className="w-[450px] bg-[#FDF9F6] p-6">
                        {(() => {
                            const m = menfesses.find(x => x.id === downloadingId);
                            if (!m) return null;
                            return (
                                <div className="relative p-8 bg-white border border-brown-100 rounded-[2rem] shadow-sm text-left overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-brown-50 rounded-bl-full opacity-50"></div>
                                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-50 rounded-tr-full opacity-60"></div>

                                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-brown-50 relative z-10">
                                        <div className="font-black text-brown-800 text-2xl tracking-tight">UNBINFESS</div>
                                        <div className="text-sm font-bold text-brown-400 bg-brown-50 px-3 py-1 rounded-full border border-brown-100/50">#{m.id}</div>
                                    </div>

                                    <div className="flex flex-col gap-3 mb-8 relative z-10">
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-bold text-brown-400 w-12 uppercase tracking-wide">Untuk</span>
                                            <span className="text-base font-black text-brown-900 bg-[#F2E8E5]/50 px-3 py-1.5 rounded-lg border border-brown-100">{m.to}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-bold text-brown-400 w-12 uppercase tracking-wide">Dari</span>
                                            <span className="text-base font-bold text-brown-700">{m.from || 'Anonim'}</span>
                                        </div>
                                    </div>

                                    <div className="bg-[#F2E8E5]/40 p-6 rounded-2xl border border-brown-50 relative z-10 min-h-[120px]">
                                        <div className="absolute -top-3 left-4 text-brown-200 text-5xl font-serif">"</div>
                                        <p className="text-brown-800 font-medium whitespace-pre-wrap break-words break-all leading-relaxed text-lg relative z-10 pt-2 pb-2 px-2 text-center italic">
                                            {m.message}
                                        </p>
                                        <div className="absolute -bottom-7 right-4 text-brown-200 text-5xl font-serif rotate-180">"</div>
                                    </div>

                                    <div className="mt-8 text-center text-xs font-bold text-brown-300 uppercase tracking-widest relative z-10">
                                        unbinfess.yeomestudio.com • by Kominfo
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
