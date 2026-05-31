import React from 'react';

const LandingPage = () => {
    return (
        // Kontainer Utama: Berfungsi memusatkan konten, menggunakan flexbox, dengan tinggi layar minimum (min-h-screen)
        // Warna Background (bg) menggunakan '#FDF9F6' untuk kesan krem hangat (cozy). 
        // Teks di-set default font-sans.
        <div className="min-h-screen bg-[#FDF9F6] text-[#4A3B32] font-sans flex items-center justify-center p-6">

            {/* Wrapper Konten: Membatasi lebar konten maksimal pada ukuran desktop */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full flex flex-col items-center text-center space-y-10" style={{ opacity: 1, transform: 'none' }}>
                <div className="absolute top-0 left-1/4 w-12 h-12 bg-brown-300 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-blob"></div>
                <div className="absolute top-10 right-1/4 w-16 h-16 bg-orange-200 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-blob animation-delay-2000"></div>

                {/* Hero Section */}
                <div className="space-y-4 relative z-10 w-full flex flex-col items-center">
                    <span className="inline-block py-1.5 px-4 rounded-full bg-brown-100 text-brown-800 text-sm font-bold tracking-wide border border-brown-200 shadow-sm">
                        🤫 Rahasia Terjamin 100%
                    </span>

                    <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brown-900 via-brown-700 to-brown-500 tracking-tight leading-tight">
                        UNBINFESS <br className="hidden sm:block" />

                    </h1>

                    <p className="mt-6 text-lg sm:text-xl md:text-2xl text-brown-600 max-w-2xl mx-auto font-medium" style={{ opacity: 1 }}>
                        Tempat aman buat menyampaikan pesan rahasia, kekaguman terpendam, atau sekadar curhatan receh di kampus.
                    </p>
                </div>

                {/* Tombol CTA (Call to Action) */}
                {/* Menggunakan flex dan gap untuk sejajar ke samping pada layar md+, menumpuk (kolom) di layar sm */}
                <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto relative z-10" style={{ opacity: 1, transform: 'none' }}>
                    <button className="px-8 py-4 bg-brown-800 text-white font-bold rounded-full hover:bg-brown-900 transition-all duration-300 shadow-[0_0_20px_rgba(72,51,42,0.4)] hover:shadow-[0_0_30px_rgba(72,51,42,0.6)] hover:-translate-y-1 active:scale-95 w-full sm:w-auto text-center">
                        Mulai Tulis Menfess lo sekarang
                    </button>
                    <a href="#timeline" className="px-8 py-4 bg-white text-brown-800 font-bold rounded-full border-2 border-brown-200 hover:border-brown-400 hover:bg-brown-50 transition-all duration-300 active:scale-95 w-full sm:w-auto text-center">
                        Lihat Timeline
                    </a>
                </div>

                {/* Statistik Grid */}
                {/* Menggunakan grid 3 kolom pada layar md+, 1 kolom untuk di HP */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full pt-10 mt-10 border-t border-[#E8DCCB]/50">

                    {/* Card Statistik 1 */}
                    <div className="bg-white/80 backdrop-blur border border-[#E8DCCB] rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center transition-transform hover:scale-105">
                        <h3 className="text-3xl font-black mb-1">1+</h3>
                        <p className="text-[#8B5A2B] font-semibold text-sm uppercase tracking-wider">Pesan Terkirim</p>
                    </div>

                    {/* Card Statistik 2 */}
                    <div className="bg-white/80 backdrop-blur border border-[#E8DCCB] rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center transition-transform hover:scale-105">
                        <h3 className="text-3xl font-black mb-1">100%</h3>
                        <p className="text-[#8B5A2B] font-semibold text-sm uppercase tracking-wider">Anonimitas</p>
                    </div>

                    {/* Card Statistik 3 */}
                    <div className="bg-white/80 backdrop-blur border border-[#E8DCCB] rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center transition-transform hover:scale-105">
                        <h3 className="text-3xl font-black mb-1">24/7</h3>
                        <p className="text-[#8B5A2B] font-semibold text-sm uppercase tracking-wider">Dimoderasi</p>
                    </div>

                </div>

                {/* Sponsor Section */}
                <div className="pt-8 w-full flex flex-col items-center justify-center opacity-80 hover:opacity-100 transition-opacity">
                    <p className="text-sm text-brown-500 font-semibold mb-3 uppercase tracking-wider">Sponsored by</p>
                    <img src="/yeome.png" alt="Yeome Sponsor" className="h-10 sm:h-12 md:h-14 object-contain hover:scale-105 transition-transform duration-300 drop-shadow-sm" />
                </div>

            </div>
        </div>
    );
};

export default LandingPage;
