import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SALE, SALE_FILTER_KEY, isSaleLive, saleEndLabel } from '../../data/sale.js';

/* Faint snowflakes tiled behind the copy. A data-URI SVG, so it costs no
   extra request, and it is static — nothing animating on a phone battery. */
const SNOW = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120' fill='none' stroke='%23DCE7F1' stroke-width='1' stroke-linecap='round'%3E%3Cg opacity='.55'%3E%3Cpath d='M20 12v16M12 20h16M14.3 14.3l11.4 11.4M25.7 14.3L14.3 25.7'/%3E%3C/g%3E%3Cg opacity='.35'%3E%3Cpath d='M88 70v12M82 76h12M83.8 71.8l8.4 8.4M92.2 71.8l-8.4 8.4'/%3E%3C/g%3E%3Ccircle cx='64' cy='28' r='1.4' fill='%23DCE7F1' stroke='none' opacity='.5'/%3E%3Ccircle cx='28' cy='88' r='1.2' fill='%23DCE7F1' stroke='none' opacity='.4'/%3E%3Ccircle cx='104' cy='20' r='1' fill='%23DCE7F1' stroke='none' opacity='.4'/%3E%3Ccircle cx='52' cy='104' r='1.4' fill='%23DCE7F1' stroke='none' opacity='.45'/%3E%3C/svg%3E")`;

export default function SaleBanner() {
    const navigate = useNavigate();
    if (!isSaleLive()) return null;

    const ends = saleEndLabel();

    return (
        <section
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

            <div className="relative max-w-xl mx-auto">
                <p className="font-avenir text-[11px] sm:text-xs uppercase tracking-[0.35em] text-[#98A4AC]">
                    {SALE.name}
                </p>

                <div className="w-10 h-px bg-[#98A4AC]/60 mx-auto my-5" />

                <h2
                    id="sale-heading"
                    className="font-poppins font-extralight leading-none text-[#F6F9FC]"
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

                <p className="font-avenir font-light text-sm sm:text-base text-[#DCE7F1]/85 mt-6 mb-8 max-w-sm mx-auto leading-relaxed">
                    {SALE.subline}
                </p>

                <button
                    onClick={() => navigate('/shop', { state: { category: SALE_FILTER_KEY } })}
                    className="w-full sm:w-auto min-h-[48px] px-10 py-3.5 bg-[#A96142] text-white border border-[#A96142] text-sm uppercase tracking-widest font-avenir [@media(hover:hover)]:hover:bg-transparent [@media(hover:hover)]:hover:text-[#EEF2F6] [@media(hover:hover)]:hover:border-[#EEF2F6] active:bg-[#8f5237] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EEF2F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#22303A] touch-manipulation"
                >
                    {SALE.cta}
                </button>

                {ends && (
                    <p className="font-avenir text-[11px] uppercase tracking-widest text-[#98A4AC] mt-5">
                        Ends {ends}
                    </p>
                )}
            </div>
        </section>
    );
}
