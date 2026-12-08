import React, { useEffect, useRef, useState } from 'react';
import { SALE, isSaleLive, saleEndLabel } from '../../data/sale.js';

/* Faint snowflakes tiled behind the copy. A data-URI SVG, so it costs no
   extra request. The few flakes that actually drift live in FLAKES below. */
const SNOW = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120' fill='none' stroke='%23DCE7F1' stroke-width='1' stroke-linecap='round'%3E%3Cg opacity='.55'%3E%3Cpath d='M20 12v16M12 20h16M14.3 14.3l11.4 11.4M25.7 14.3L14.3 25.7'/%3E%3C/g%3E%3Cg opacity='.35'%3E%3Cpath d='M88 70v12M82 76h12M83.8 71.8l8.4 8.4M92.2 71.8l-8.4 8.4'/%3E%3C/g%3E%3Ccircle cx='64' cy='28' r='1.4' fill='%23DCE7F1' stroke='none' opacity='.5'/%3E%3Ccircle cx='28' cy='88' r='1.2' fill='%23DCE7F1' stroke='none' opacity='.4'/%3E%3Ccircle cx='104' cy='20' r='1' fill='%23DCE7F1' stroke='none' opacity='.4'/%3E%3Ccircle cx='52' cy='104' r='1.4' fill='%23DCE7F1' stroke='none' opacity='.45'/%3E%3C/svg%3E")`;

/* Nine flakes, spread across the width. Each falls over 22-30 seconds — slow
   enough to read as atmosphere rather than a snow globe. Negative delays start
   them already mid-fall so the banner never opens on an empty sky.
   sway = sideways drift (px), o = peak opacity. */
const FLAKES = [
    { left: '7%',  size: 3, dur: 22, delay: -3,  sway: 10,  o: 0.55 },
    { left: '16%', size: 2, dur: 27, delay: -14, sway: -8,  o: 0.4 },
    { left: '27%', size: 4, dur: 25, delay: -9,  sway: 14,  o: 0.5 },
    { left: '38%', size: 2, dur: 30, delay: -21, sway: -10, o: 0.4 },
    { left: '49%', size: 3, dur: 24, delay: -6,  sway: 8,   o: 0.5 },
    { left: '61%', size: 2, dur: 28, delay: -17, sway: -12, o: 0.45 },
    { left: '72%', size: 4, dur: 26, delay: -11, sway: 12,  o: 0.5 },
    { left: '83%', size: 3, dur: 23, delay: -1,  sway: -9,  o: 0.5 },
    { left: '93%', size: 2, dur: 29, delay: -19, sway: 10,  o: 0.4 },
];

export default function SaleBanner() {
    const live = isSaleLive();
    const ref = useRef(null);

    /* inView: on screen right now — the flakes only fall while this is true.
       seen: has been on screen at least once — the copy eases in then, once. */
    const [inView, setInView] = useState(false);
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        // Very old browsers: skip the motion, show everything.
        if (typeof IntersectionObserver === 'undefined') {
            setSeen(true);
            return undefined;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                setInView(entry.isIntersecting);
                if (entry.isIntersecting) setSeen(true);
            },
            { threshold: 0.2 },
        );
        io.observe(el);
        return () => io.disconnect();
    }, [live]);

    /* Flakes travel exactly the banner's height, whatever the screen width. */
    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const setFall = () => el.style.setProperty('--fall', `${el.offsetHeight + 16}px`);
        setFall();
        if (typeof ResizeObserver === 'undefined') return undefined;
        const ro = new ResizeObserver(setFall);
        ro.observe(el);
        return () => ro.disconnect();
    }, [live]);

    if (!live) return null;

    const ends = saleEndLabel();
    const delay = (ms) => ({ '--d': `${ms}ms` });

    return (
        <section
            ref={ref}
            data-inview={inView}
            data-seen={seen}
            aria-labelledby="sale-heading"
            className="relative overflow-hidden bg-[#22303A] text-[#EEF2F6] px-6 py-14 md:py-20 text-center"
        >
            {/* Decoration only */}
            <div
                aria-hidden="true"
                className="absolute inset-0 opacity-60"
                style={{ backgroundImage: SNOW, backgroundSize: '120px 120px' }}
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#2B3B47]/70 via-transparent to-[#1A242C]/80"
            />
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
                {FLAKES.map((f, i) => (
                    <span
                        key={i}
                        className="sale-flake"
                        style={{
                            left: f.left,
                            width: f.size,
                            height: f.size,
                            animationDuration: `${f.dur}s`,
                            animationDelay: `${f.delay}s`,
                            '--sway': `${f.sway}px`,
                            '--o': f.o,
                        }}
                    />
                ))}
            </div>

            <div className="relative max-w-xl mx-auto">
                <p
                    className="sale-reveal font-avenir text-[11px] sm:text-xs uppercase tracking-[0.35em] text-[#98A4AC]"
                    style={delay(0)}
                >
                    {SALE.name}
                </p>

                <div className="sale-reveal w-10 h-px bg-[#98A4AC]/60 mx-auto my-5" style={delay(120)} />

                <h2
                    id="sale-heading"
                    className="sale-reveal font-poppins font-extralight leading-none text-[#F6F9FC]"
                    style={delay(240)}
                >
                    <span className="block font-avenir font-light text-sm sm:text-base uppercase tracking-[0.3em] text-[#DCE7F1] mb-3">
                        Up to
                    </span>
                    <span className="block text-[5.5rem] sm:text-[7rem] md:text-[8.5rem] tracking-tight">
                        {SALE.discountValue}
                    </span>
                    <span className="block font-avenir font-light text-2xl sm:text-3xl uppercase tracking-[0.4em] mt-2 pl-[0.4em]">
                        off
                    </span>
                </h2>

                <p
                    className="sale-reveal font-avenir font-light text-sm sm:text-base text-[#DCE7F1]/85 mt-6 max-w-sm mx-auto leading-relaxed"
                    style={delay(420)}
                >
                    {SALE.subline}
                </p>

                {ends && (
                    <p
                        className="sale-reveal font-avenir text-[11px] uppercase tracking-widest text-[#98A4AC] mt-5"
                        style={delay(520)}
                    >
                        Ends {ends}
                    </p>
                )}
            </div>
        </section>
    );
}
