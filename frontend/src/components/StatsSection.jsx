import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Send, ShieldCheck, Clock4, Sparkles } from 'lucide-react';

// Animated counter hook
function useCountUp(target, duration = 1200) {
    const [count, setCount] = useState(0);
    const startTimeRef = useRef(null);

    useEffect(() => {
        if (target === 0) return;
        startTimeRef.current = null;

        const step = (timestamp) => {
            if (!startTimeRef.current) startTimeRef.current = timestamp;
            const elapsed = timestamp - startTimeRef.current;
            const progress = Math.min(elapsed / duration, 1);
            // easeOutExpo
            const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
    }, [target, duration]);

    return count;
}

const StatCard = ({ icon: Icon, value, suffix = '', label, color, delay, isNumber, index }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-40px' });
    const animatedValue = useCountUp(inView && isNumber ? value : 0, 1400);

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 32, scale: 0.92 }}
            animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{
                duration: 0.7,
                delay,
                ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex-1 min-w-[200px] cursor-default select-none group"
        >
            {/* Card */}
            <div
                className="relative overflow-hidden rounded-3xl p-6 sm:p-8 transition-all duration-500 group-hover:-translate-y-1.5"
                style={{
                    background: 'rgba(255,255,255,0.7)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    border: `1.5px solid ${color.border}`,
                    boxShadow: `0 4px 24px ${color.glow}, 0 1px 0 rgba(255,255,255,0.8) inset`,
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = `0 12px 40px ${color.glowHover}, 0 1px 0 rgba(255,255,255,0.9) inset`;
                    e.currentTarget.style.borderColor = color.borderHover;
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = `0 4px 24px ${color.glow}, 0 1px 0 rgba(255,255,255,0.8) inset`;
                    e.currentTarget.style.borderColor = color.border;
                }}
            >
                {/* Decorative blob */}
                <div
                    className="pointer-events-none absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-30 transition-opacity duration-500 group-hover:opacity-50"
                    style={{ background: `radial-gradient(circle, ${color.blob} 0%, transparent 70%)` }}
                />

                {/* Icon with gradient ring */}
                <div className="relative w-16 h-16 mb-5">
                    {/* Spinning gradient ring */}
                    <div
                        className="absolute inset-0 rounded-2xl animate-spin-slow opacity-60 group-hover:opacity-100 transition-opacity duration-500"
                        style={{
                            background: `conic-gradient(from 0deg, ${color.ringFrom}, ${color.ringTo}, transparent, ${color.ringFrom})`,
                            padding: '2px',
                            mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                            maskComposite: 'exclude',
                            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                            WebkitMaskComposite: 'xor',
                        }}
                    />
                    {/* Icon container */}
                    <div
                        className="absolute inset-[3px] rounded-[14px] flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                        style={{
                            background: color.iconBg,
                            boxShadow: `0 4px 16px ${color.glow}`,
                        }}
                    >
                        <Icon size={24} style={{ color: color.icon }} strokeWidth={2.2} />
                    </div>
                </div>

                {/* Value */}
                <div
                    className="text-4xl sm:text-5xl font-black tracking-tight mb-2 leading-none"
                    style={{
                        background: `linear-gradient(135deg, ${color.grad[0]}, ${color.grad[1]})`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                    }}
                >
                    {isNumber ? animatedValue : value}{suffix}
                </div>

                {/* Label with shimmer */}
                <div
                    className="text-[11px] font-bold uppercase tracking-[0.2em] animate-shimmer"
                    style={{
                        backgroundImage: `linear-gradient(90deg, ${color.labelColor} 0%, ${color.labelShimmer} 50%, ${color.labelColor} 100%)`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                        backgroundSize: '200% auto',
                    }}
                >
                    {label}
                </div>

                {/* Subtle sparkle on hover */}
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-60 transition-opacity duration-500">
                    <Sparkles size={14} style={{ color: color.icon }} />
                </div>
            </div>
        </motion.div>
    );
};

const StatsSection = ({ count }) => {
    const stats = [
        {
            icon: Send,
            value: count,
            suffix: '+',
            label: 'Pesan Terkirim',
            isNumber: true,
            color: {
                bg: 'linear-gradient(135deg, #FDE8D0, #FBBF85)',
                glow: 'rgba(194,98,27,0.10)',
                glowHover: 'rgba(194,98,27,0.22)',
                icon: '#C2621B',
                iconBg: 'linear-gradient(135deg, #FDE8D0, #FBBF85)',
                grad: ['#C2621B', '#E8893C'],
                border: 'rgba(251,191,133,0.4)',
                borderHover: 'rgba(251,191,133,0.7)',
                blob: '#FDE8D0',
                ringFrom: '#FBBF85',
                ringTo: '#C2621B',
                labelColor: '#a37c6b',
                labelShimmer: '#C2621B',
            },
        },
        {
            icon: ShieldCheck,
            value: '100',
            suffix: '%',
            label: 'Anonimitas',
            isNumber: false,
            color: {
                bg: 'linear-gradient(135deg, #E0F4E8, #A7DDB5)',
                glow: 'rgba(26,122,66,0.08)',
                glowHover: 'rgba(26,122,66,0.20)',
                icon: '#1A7A42',
                iconBg: 'linear-gradient(135deg, #E0F4E8, #A7DDB5)',
                grad: ['#1A7A42', '#34A560'],
                border: 'rgba(167,221,181,0.4)',
                borderHover: 'rgba(167,221,181,0.7)',
                blob: '#E0F4E8',
                ringFrom: '#A7DDB5',
                ringTo: '#1A7A42',
                labelColor: '#5a8a6b',
                labelShimmer: '#1A7A42',
            },
        },
        {
            icon: Clock4,
            value: '24/7',
            suffix: '',
            label: 'Dimoderasi',
            isNumber: false,
            color: {
                bg: 'linear-gradient(135deg, #E2E5FD, #B5BDFB)',
                glow: 'rgba(59,63,184,0.08)',
                glowHover: 'rgba(59,63,184,0.20)',
                icon: '#3B3FB8',
                iconBg: 'linear-gradient(135deg, #E2E5FD, #B5BDFB)',
                grad: ['#3B3FB8', '#6366F1'],
                border: 'rgba(181,189,251,0.4)',
                borderHover: 'rgba(181,189,251,0.7)',
                blob: '#E2E5FD',
                ringFrom: '#B5BDFB',
                ringTo: '#3B3FB8',
                labelColor: '#6b6e9a',
                labelShimmer: '#3B3FB8',
            },
        },
    ];

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 relative z-10">
            {/* Section heading */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center gap-3 mb-6"
            >
                <div className="h-px flex-1 max-w-[60px] bg-gradient-to-r from-transparent to-brown-200" />
                <span className="text-[11px] font-bold text-brown-400 uppercase tracking-[0.25em]">
                    Platform Stats
                </span>
                <div className="h-px flex-1 max-w-[60px] bg-gradient-to-l from-transparent to-brown-200" />
            </motion.div>

            {/* Stats grid */}
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
                {stats.map((stat, i) => (
                    <StatCard key={stat.label} {...stat} delay={i * 0.12} index={i} />
                ))}
            </div>
        </div>
    );
};

export default StatsSection;
