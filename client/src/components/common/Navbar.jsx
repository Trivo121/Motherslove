import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../../assets/logo.PNG';
import { useAuth } from '../../context/AuthContext';
import { SALE, SALE_FILTER_KEY, isSaleLive } from '../../data/sale.js';

const Icon = ({ children, size = 20, className = '' }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
        {children}
    </svg>
);

const BagIcon = (props) => (
    <Icon {...props}>
        <path d="M6 7h12l1 13H5L6 7z" />
        <path d="M9 7a3 3 0 016 0" />
    </Icon>
);

const ChevronIcon = (props) => (
    <Icon {...props}>
        <path d="M6 9l6 6 6-6" />
    </Icon>
);

const MenuIcon = (props) => (
    <Icon {...props}>
        <path d="M4 6h16M4 12h16M4 18h16" />
    </Icon>
);

const CloseIcon = (props) => (
    <Icon {...props}>
        <path d="M18 6L6 18M6 6l12 12" />
    </Icon>
);

const UserIcon = (props) => (
    <Icon {...props}>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </Icon>
);

export default function Navbar({ cartCount = 0 }) {
    const [accountOpen, setAccountOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const navigate = useNavigate();
    const navLinks = ['Home', 'Shop', 'About', 'Contact'];
    
    // Consume Auth context
    const { user, profile, signOut } = useAuth();
    
    // Get user's name for display (prefer profile name, fallback to email prefix)
    const displayName = profile?.name || user?.user_metadata?.full_name || (user?.email ? user.email.split('@')[0] : 'Account');

    const handleSignOut = async () => {
        await signOut();
        setAccountOpen(false);
        // Optionally reload or navigate home
        window.location.href = '/';
    };

    /* The sale strip fades away as soon as the page moves, and comes back
       when you return to the top. */
    const [scrolled, setScrolled] = useState(false);
    const saleLive = isSaleLive();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll(); // the page may already be scrolled on mount
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const currentPath = window.location.pathname;
    const isActive = (link) => {
        const paths = { Home: '/', Shop: '/shop', About: '#', Contact: '#' };
        const targetPath = paths[link];
        if (targetPath === '/') return currentPath === '/';
        if (targetPath === '#') return false;
        return currentPath.startsWith(targetPath);
    };

    return (
        <div className="sticky top-0 z-40 w-full pt-[env(safe-area-inset-top)] bg-white">
            {/* Utility Bar — fades out and collapses once the page is scrolled */}
            {saleLive && (
            <div
                aria-hidden={scrolled}
                className={`bg-[#22303A] text-[#DCE7F1] text-[10px] sm:text-[11px] font-avenir tracking-widest px-4 md:px-10 grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center overflow-hidden transition-all duration-300 ease-out motion-reduce:transition-none ${scrolled
                    ? 'max-h-0 py-0 opacity-0 pointer-events-none border-b-0'
                    : 'max-h-12 py-2 opacity-100 border-b border-white/5'
                    }`}
            >
                {/* On a phone the centre column is gone, so the 50% message
                    joins the label instead of being dropped. */}
                <div className="text-left uppercase font-light whitespace-nowrap">
                    <span>{SALE.name}</span>
                    <span className="sm:hidden"> · Up to {SALE.discountValue} off</span>
                </div>
                <div className="hidden sm:flex justify-center">
                    <span className="font-light whitespace-nowrap">UP TO {SALE.discountValue} OFF ON SELECTED PRODUCTS</span>
                </div>
                <div className="text-right">
                    {/* Negative margin stretches the tap area to the full height of the strip */}
                    <button
                        onClick={() => navigate('/shop', { state: { category: SALE_FILTER_KEY } })}
                        tabIndex={scrolled ? -1 : 0}
                        className="-my-2 py-2 pl-4 [@media(hover:hover)]:hover:text-white active:text-white transition-colors uppercase font-normal text-[10px] cursor-pointer touch-manipulation"
                    >
                        Shop Sale
                    </button>
                </div>
            </div>
            )}

            <nav className="grid grid-cols-[1fr_auto_1fr] items-center px-4 md:px-10 py-4 md:py-5 bg-white border-b border-[#2D3329]/5 relative">
                <div className="flex items-center gap-4">
                    <button className="md:hidden text-[#2D3329] hover:text-[#A96142] transition-colors" onClick={() => setMenuOpen(true)}>
                        <MenuIcon size={24} />
                    </button>
                    <img src={logo} alt="Mother's Love" className="hidden sm:block h-7 md:h-9 w-auto object-contain cursor-pointer" onClick={() => navigate('/')} />
                    <div className="hidden md:flex items-center gap-6 text-[#2D3329] text-sm font-avenir font-light">
                        {navLinks.map((link, i) => {
                            const paths = { Home: '/', Shop: '/shop', About: '#', Contact: '#' };
                            const active = isActive(link);
                            return (
                                <a 
                                    key={i} 
                                    onClick={(e) => { e.preventDefault(); navigate(paths[link] || '#'); }} 
                                    href="#" 
                                    className={`cursor-pointer transition-colors ${active ? 'text-[#A96142] font-semibold' : 'hover:text-[#A96142]'}`}
                                >
                                    {link}
                                </a>
                            );
                        })}
                    </div>
                </div>

                <h1 onClick={() => navigate('/')} className="cursor-pointer font-cinzel text-lg sm:text-2xl md:text-3xl tracking-widest text-[#2D3329] text-center hover:text-[#A96142] transition-colors justify-self-center whitespace-nowrap w-full">
                    MOTHER'S LOVE
                </h1>

                <div className="flex items-center gap-4 md:gap-6 justify-end text-[#2D3329] text-sm font-avenir font-light relative">
                    <button onClick={() => setAccountOpen(!accountOpen)} className="flex items-center gap-1 hover:text-[#A96142] transition-colors">
                        <span className="hidden md:inline">{user ? `Hi, ${displayName}` : 'Account'}</span>
                        <span className="md:hidden"><UserIcon size={22} /></span>
                        <ChevronIcon size={14} className={`hidden md:block transition-transform ${accountOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {accountOpen && (
                        <div className="absolute top-8 right-12 md:right-14 bg-white border border-[#2D3329]/10 shadow-lg py-2 w-48 text-sm z-50">
                            {user ? (
                                <>
                                    <div className="px-4 py-2 border-b border-[#2D3329]/10 text-[#737373] text-xs break-all mb-1">
                                        {user.email}
                                    </div>
                                    {profile?.role === 'admin' && (
                                        <button onClick={() => { setAccountOpen(false); navigate('/admin'); }} className="block w-full text-left px-4 py-2 hover:bg-[#FDF6F3] hover:text-[#A96142]">Admin Dashboard</button>
                                    )}
                                    <button onClick={() => { setAccountOpen(false); navigate('/profile'); }} className="block w-full text-left px-4 py-2 hover:bg-[#FDF6F3] hover:text-[#A96142]">My Profile</button>
                                    <button onClick={handleSignOut} className="block w-full text-left px-4 py-2 hover:bg-[#FDF6F3] hover:text-[#A96142]">Sign Out</button>
                                </>
                            ) : (
                                <>
                                    <button onClick={() => window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { view: 'login' } }))} className="block w-full text-left px-4 py-2 hover:bg-[#FDF6F3] hover:text-[#A96142]">Sign In</button>
                                    <button onClick={() => window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { view: 'signup' } }))} className="block w-full text-left px-4 py-2 hover:bg-[#FDF6F3] hover:text-[#A96142]">Sign Up</button>
                                </>
                            )}
                        </div>
                    )}
                    <button onClick={() => navigate('/cart')} aria-label="Shopping cart" className="relative hover:text-[#A96142] transition-colors">
                        <BagIcon size={22} />
                        {cartCount > 0 && (
                            <span className="absolute -top-2 -right-2 bg-[#A96142] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">{cartCount}</span>
                        )}
                    </button>
                </div>
            </nav>

            {/* Mobile Menu Overlay */}
            {menuOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div className="absolute inset-0 bg-black/40 transition-opacity" onClick={() => setMenuOpen(false)} />
                    <div className="relative w-64 max-w-[80%] bg-white h-full shadow-2xl flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
                        <div className="flex items-center justify-between p-4 border-b border-[#2D3329]/10">
                            <span className="font-cinzel text-lg tracking-widest text-[#2D3329]">MENU</span>
                            <button onClick={() => setMenuOpen(false)} className="text-[#737373] hover:text-[#A96142] p-1">
                                <CloseIcon size={24} />
                            </button>
                        </div>
                        <div className="flex flex-col py-2 overflow-y-auto">
                            {navLinks.map((link, i) => {
                                const paths = { Home: '/', Shop: '/shop', About: '#', Contact: '#' };
                                const active = isActive(link);
                                return (
                                    <a
                                        key={i}
                                        onClick={(e) => { e.preventDefault(); navigate(paths[link] || '#'); setMenuOpen(false); }}
                                        href="#"
                                        className={`px-6 py-4 font-avenir text-base transition-colors ${active ? 'text-[#A96142] font-semibold bg-[#FDF6F3]' : 'text-[#2D3329] hover:bg-[#FDF6F3] hover:text-[#A96142]'}`}
                                    >
                                        {link}
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
