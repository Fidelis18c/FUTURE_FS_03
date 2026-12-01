import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Menu, X, ChevronDown, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const [openSection, setOpenSection] = useState(null);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setOpenSection(null);
  };

  // The full-page mobile menu locks the page behind it.
  useEffect(() => {
    if (!isMenuOpen) return;
    document.body.style.overflow = 'hidden';
    // Widening to desktop hides the menu, so release the lock with it.
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onChange = () => { if (desktop.matches) setIsMenuOpen(false); };
    desktop.addEventListener('change', onChange);
    return () => {
      document.body.style.overflow = '';
      desktop.removeEventListener('change', onChange);
    };
  }, [isMenuOpen]);
  const { cartCount, setIsCartOpen } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const quickLinks = [
    { name: 'About Us', path: '/about' },
    { name: 'Contact Us', path: '/contact' },
  ];

  const navLinks = [
    {
      name: 'Phones',
      dropdown: [
        { name: 'iPhones', path: '/phones/iphone' },
        { name: 'Samsung', path: '/phones/samsung' },
        { name: 'Pixel', path: '/phones/pixel' },
      ],
    },
    {
      name: 'Audio',
      dropdown: [
        { name: 'JBL', path: '/audio/jbl' },
      ],
    },
    {
      name: 'Tablets',
      dropdown: [
        { name: 'iPads', path: '/tablets/ipad' },
        { name: 'Samsung Tablets', path: '/tablets/samsung' },
      ],
    },


  ];

  // Close the search dropdown on an outside click. A fixed backdrop can't be
  // used: the navbar's backdrop-filter would confine it to the bar itself.
  useEffect(() => {
    if (!isSearchOpen) return;
    const close = (e) => {
      if (!searchRef.current?.contains(e.target)) setIsSearchOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [isSearchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${searchQuery}`);
      setIsSearchOpen(false);
    }
  };

  return (
    <>
    <nav className="sticky top-0 z-50 w-full">
      <div className="w-full">
      <div
        className={`relative navbar-glass flex items-center justify-between w-full pl-5 pr-2 md:px-14 lg:px-24 h-12 !bg-white has-[.nav-item:hover]:!border-b-transparent ${isSearchOpen ? '!border-b-transparent' : ''}`}
      >
        {/* Logo */}
        <Link to="/" className="flex items-center">
          <img src="/HSMOBILESTORElogo.webp" alt="HS MOBILE STORE" className="h-9 md:h-10 w-auto object-contain" />
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center space-x-12 ml-32 mr-auto">
          {navLinks.map((link) => (
            // Not `relative`: the card positions against the whole bar, so it
            // spans the page. h-12 keeps the hover alive down to its top edge.
            <div
              key={link.name}
              className="nav-item group h-12 flex items-center"
              // offsetLeft is relative to the bar, so the dropdown's items
              // can line up under whichever link is open.
              onMouseEnter={(e) => e.currentTarget.style.setProperty('--link-x', `${e.currentTarget.offsetLeft}px`)}
              onFocus={(e) => e.currentTarget.style.setProperty('--link-x', `${e.currentTarget.offsetLeft}px`)}
            >
              <button
                type="button"
                className="flex items-center h-full nav-link !font-normal text-black hover:text-brand-orange transition-colors cursor-default"
              >
                <span className="relative">
                  {link.name}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-orange transition-all duration-300 group-hover:w-full"></span>
                </span>
              </button>

              {/* Full-width dropdown, sliding out of the navbar */}
              <div className="absolute top-full left-0 right-0 grid grid-rows-[0fr] invisible group-hover:grid-rows-[1fr] group-hover:visible group-focus-within:grid-rows-[1fr] group-focus-within:visible transition-all duration-300 ease-out">
                <div className="overflow-hidden">
                  <div className="bg-white border-b border-black/20 pl-[var(--link-x)] pt-12 pb-24 flex flex-col items-start gap-3">
                    {link.dropdown.map((sub) => (
                      <Link
                        key={sub.name}
                        to={sub.path}
                        onClick={(e) => e.currentTarget.blur()}
                        className="nav-link !font-normal text-black hover:text-brand-orange transition-colors"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Search & Icons */}
        <div className="flex items-center space-x-1 sm:space-x-4 lg:mr-12">
          <div ref={searchRef} onKeyDown={(e) => { if (e.key === 'Escape') setIsSearchOpen(false); }}>
            <button
              type="button"
              aria-label="Search"
              aria-expanded={isSearchOpen}
              onClick={() => { setIsSearchOpen((o) => !o); closeMenu(); }}
              className="flex p-2 text-black hover:text-brand-dark transition-colors [&_svg]:[stroke-width:1.75] lg:[&_svg]:[stroke-width:1.6]"
            >
              <Search size={22} strokeWidth={1.25} />
            </button>

            {/* Slides out from under the navbar: the outer box clips, so the
                card emerges from the bar's bottom edge. Spans the full page width. */}
            <AnimatePresence>
              {isSearchOpen && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="absolute top-full left-0 right-0 z-20 overflow-hidden flex flex-col justify-end"
                >
                  <div className="shrink-0 w-full bg-white border-b border-black/20 px-6 pt-12 pb-24">
                    <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex items-center bg-white rounded-full px-4 py-2 border-[0.5px] border-black/20 focus-within:border-black/40 transition-all">
                      <input
                        type="text"
                        autoFocus
                        placeholder="Search products..."
                        className="bg-transparent border-none focus:outline-none text-sm font-light text-black placeholder:text-gray-400 placeholder:font-light w-full"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 text-black hover:text-brand-dark transition-colors [&>svg]:[stroke-width:1.75] lg:[&>svg]:[stroke-width:1.6]"
          >
            <ShoppingCart size={22} strokeWidth={1.25} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-brand-dark text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </button>

          {user && (
            <div className="hidden md:flex items-center gap-2">
              <span className="title-sm text-brand-dark">{user.full_name?.split(' ')[0]}</span>
              <button
                onClick={logout}
                className="flex items-center gap-1 nav-link !font-normal text-black hover:text-red-500 transition-colors px-3 py-2 rounded-full hover:bg-red-50"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className={`lg:hidden rounded-full [&_svg]:[stroke-width:1.75] ${isMenuOpen ? 'p-1.5 mx-1 bg-black text-white' : 'p-2 text-black'}`}
            aria-label="Menu"
            aria-expanded={isMenuOpen}
            onClick={() => { if (isMenuOpen) closeMenu(); else setIsMenuOpen(true); setIsSearchOpen(false); }}
          >
            {isMenuOpen ? <X size={20} strokeWidth={1.25} /> : <Menu size={24} strokeWidth={1.25} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu — full page below the bar, unfolding from the
          hamburger's corner (top right) */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0% 0% 100% 100%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 100%)' }}
            transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
            className="lg:hidden absolute top-full left-0 right-0 h-[calc(100dvh-3rem)] overflow-y-auto bg-white px-6 pt-4 pb-12 text-black"
          >
            {navLinks.map((link) => {
              const open = openSection === link.name;
              return (
                <div key={link.name} className="border-b border-black/10">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenSection(open ? null : link.name)}
                    className="w-full flex items-center justify-between py-4 text-xl font-light text-black"
                  >
                    {link.name}
                    <ChevronDown size={20} strokeWidth={1.5} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="pl-4 pb-3">
                          {link.dropdown.map((sub) => (
                            <Link key={sub.name} to={sub.path} onClick={closeMenu} className="block py-2.5 text-base font-light text-black">
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {quickLinks.map((link) => (
              <Link key={link.name} to={link.path} onClick={closeMenu} className="block py-4 text-xl font-light text-black border-b border-black/10">
                {link.name}
              </Link>
            ))}

            {user && (
              <div className="flex items-center justify-between pt-6">
                <span className="text-base font-light text-black">{user.full_name}</span>
                <button onClick={() => { logout(); closeMenu(); }} className="text-base font-light text-red-500">
                  Logout
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </nav>
    </>
  );
};

export default Navbar;
