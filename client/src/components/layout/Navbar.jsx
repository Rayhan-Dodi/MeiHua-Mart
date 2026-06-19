import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Globe, ChevronDown, Bell, ShoppingCart, Menu, X, LogOut, User, Settings } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { setCurrency, setLanguage, selectCurrency, selectLanguage } from '../../store/uiSlice';
import { selectCartCount } from '../../store/cartSlice';
import useDebounce from '../../hooks/useDebounce';
import { searchService } from '../../services/productService';

const LANGUAGES  = [{ code:'en', label:'English' }, { code:'bn', label:'বাংলা' }, { code:'zh', label:'中文' }, { code:'ar', label:'العربية' }];
const CURRENCIES = ['USD','BDT','CNY','EUR','GBP','AED','SAR','INR','JPY'];

export default function Navbar() {
  const { t, i18n }   = useTranslation();
  const dispatch       = useDispatch();
  const navigate       = useNavigate();
  const { user, isAuth, isBuyer, isSupplier, isAdmin, logout } = useAuth();
  const currency       = useSelector(selectCurrency);
  const lang           = useSelector(selectLanguage);
  const cartCount      = useSelector(selectCartCount);

  const [query,       setQuery]       = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSug,     setShowSug]     = useState(false);
  const [langOpen,    setLangOpen]    = useState(false);
  const [curOpen,     setCurOpen]     = useState(false);
  const [userOpen,    setUserOpen]    = useState(false);
  const [mobileOpen,  setMobileOpen]  = useState(false);
  const debounced = useDebounce(query, 350);
  const searchRef = useRef(null);

  // Fetch suggestions
  useEffect(() => {
    if (debounced.length < 2) { setSuggestions([]); return; }
    searchService.suggestions(debounced).then(s => { setSuggestions(s); setShowSug(true); });
  }, [debounced]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!searchRef.current?.contains(e.target)) setShowSug(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) { navigate(`/search?q=${encodeURIComponent(query.trim())}`); setShowSug(false); }
  };

  const handleLang = (code) => {
    dispatch(setLanguage(code));
    i18n.changeLanguage(code);
    setLangOpen(false);
  };

  const dashLink = isAdmin ? '/admin/dashboard' : isSupplier ? '/supplier/dashboard' : '/buyer/dashboard';

  return (
    <nav className="bg-brand-dark2/95 backdrop-blur border-b border-border sticky top-0 z-50">
      <div className="max-w-[1400px] mx-auto px-4 h-14 flex items-center gap-3">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-gradient-to-br from-brand-red to-brand-gold rounded-lg flex items-center justify-center text-white font-black text-base">M</div>
          <span className="font-bold text-[15px] hidden sm:block">
            MeiHua <span className="text-brand-gold text-xs">美华</span>
          </span>
        </Link>

        {/* Search bar */}
        <div ref={searchRef} className="flex-1 max-w-xl relative">
          <form onSubmit={handleSearch} className="flex bg-brand-dark3 border border-border rounded-lg overflow-hidden">
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onFocus={() => suggestions.length && setShowSug(true)}
              placeholder={t('search.placeholder')}
              className="flex-1 bg-transparent px-3 py-2 text-sm text-[#E6EDF3] placeholder:text-muted outline-none"
            />
            <button type="submit" className="bg-brand-red px-4 text-white hover:bg-brand-red-dark transition-colors">
              <Search size={15}/>
            </button>
          </form>

          {/* Suggestions dropdown */}
          {showSug && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-brand-dark2 border border-border rounded-lg shadow-xl z-50 overflow-hidden">
              {suggestions.map((s, i) => (
                <button key={i} onMouseDown={() => { navigate(`/p/${s.slug}`); setShowSug(false); setQuery(''); }}
                  className="w-full text-left px-4 py-2.5 text-sm text-muted hover:bg-brand-dark3 hover:text-[#E6EDF3] flex items-center gap-2">
                  <Search size={13} className="shrink-0"/>
                  <span className="flex-1">{s.label}</span>
                  {s.brand && <span className="text-xs text-brand-gold">{s.brand}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-1.5 ml-auto shrink-0">

          {/* Language */}
          <div className="relative hidden md:block">
            <button onClick={() => { setLangOpen(!langOpen); setCurOpen(false); setUserOpen(false); }}
              className="flex items-center gap-1 text-muted hover:text-[#E6EDF3] text-xs px-2 py-1.5 rounded border border-border hover:border-muted transition-colors">
              <Globe size={13}/> {lang.toUpperCase()} <ChevronDown size={11}/>
            </button>
            {langOpen && (
              <div className="absolute right-0 top-full mt-1 bg-brand-dark2 border border-border rounded-lg shadow-xl z-50 min-w-[140px]">
                {LANGUAGES.map(l => (
                  <button key={l.code} onClick={() => handleLang(l.code)}
                    className={`w-full text-left px-3 py-2 text-sm transition-colors ${lang===l.code?'text-brand-gold bg-brand-dark3':'text-muted hover:text-[#E6EDF3] hover:bg-brand-dark3'}`}>
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Currency */}
          <div className="relative hidden md:block">
            <button onClick={() => { setCurOpen(!curOpen); setLangOpen(false); setUserOpen(false); }}
              className="flex items-center gap-1 text-muted hover:text-[#E6EDF3] text-xs px-2 py-1.5 rounded border border-border hover:border-muted transition-colors">
              {currency} <ChevronDown size={11}/>
            </button>
            {curOpen && (
              <div className="absolute right-0 top-full mt-1 bg-brand-dark2 border border-border rounded-lg shadow-xl z-50 grid grid-cols-3 gap-0.5 p-1 w-40">
                {CURRENCIES.map(c => (
                  <button key={c} onClick={() => { dispatch(setCurrency(c)); setCurOpen(false); }}
                    className={`text-xs px-2 py-1.5 rounded transition-colors ${currency===c?'bg-brand-gold text-brand-dark font-semibold':'text-muted hover:text-[#E6EDF3] hover:bg-brand-dark3'}`}>
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          {isAuth ? (
            <>
              {/* Cart / RFQ */}
              <Link to="/buyer/rfqs/create" className="relative p-2 text-muted hover:text-[#E6EDF3] transition-colors">
                <ShoppingCart size={18}/>
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-brand-red text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Notifications */}
              <button className="relative p-2 text-muted hover:text-[#E6EDF3] transition-colors hidden md:block">
                <Bell size={18}/>
              </button>

              {/* User menu */}
              <div className="relative">
                <button onClick={() => { setUserOpen(!userOpen); setLangOpen(false); setCurOpen(false); }}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg bg-brand-dark3 border border-border hover:border-muted transition-colors">
                  <div className="w-6 h-6 bg-brand-red rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {user?.profile?.firstName?.[0] || user?.email?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-xs text-[#E6EDF3] hidden md:block max-w-[90px] truncate">
                    {user?.profile?.displayName || user?.profile?.firstName || 'Account'}
                  </span>
                  <ChevronDown size={11} className="text-muted"/>
                </button>

                {userOpen && (
                  <div className="absolute right-0 top-full mt-1 bg-brand-dark2 border border-border rounded-lg shadow-xl z-50 w-52 py-1">
                    <div className="px-3 py-2 border-b border-border">
                      <p className="text-xs font-semibold text-[#E6EDF3] truncate">{user?.profile?.company || user?.profile?.firstName}</p>
                      <p className="text-[10px] text-muted capitalize">{user?.role}</p>
                    </div>
                    <Link to={dashLink} onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-muted hover:text-[#E6EDF3] hover:bg-brand-dark3 transition-colors">
                      <User size={14}/> Dashboard
                    </Link>
                    <Link to={`${dashLink.replace('/dashboard','')}/settings`} onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-muted hover:text-[#E6EDF3] hover:bg-brand-dark3 transition-colors">
                      <Settings size={14}/> Settings
                    </Link>
                    <div className="border-t border-border mt-1 pt-1">
                      <button onClick={() => { logout(); setUserOpen(false); }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-brand-red hover:bg-brand-dark3 transition-colors">
                        <LogOut size={14}/> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login"    className="text-muted hover:text-[#E6EDF3] text-sm px-3 py-1.5 transition-colors hidden sm:block">
                {t('nav.signIn')}
              </Link>
              <Link to="/register" className="btn-primary btn-sm text-sm">
                {t('nav.joinFree')}
              </Link>
            </>
          )}

          {/* Mobile menu toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-muted">
            {mobileOpen ? <X size={20}/> : <Menu size={20}/>}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-brand-dark2 border-t border-border px-4 py-3 flex flex-col gap-2">
          <Link to="/categories"  onClick={() => setMobileOpen(false)} className="text-sm text-muted py-2">All Categories</Link>
          <Link to="/suppliers"   onClick={() => setMobileOpen(false)} className="text-sm text-muted py-2">Suppliers</Link>
          <Link to="/tools"       onClick={() => setMobileOpen(false)} className="text-sm text-muted py-2">Trade Tools</Link>
          {!isAuth && (
            <div className="flex gap-2 pt-2 border-t border-border">
              <Link to="/login"    className="flex-1 btn-ghost btn-sm text-center text-sm" onClick={() => setMobileOpen(false)}>Sign In</Link>
              <Link to="/register" className="flex-1 btn-primary btn-sm text-center text-sm" onClick={() => setMobileOpen(false)}>Join Free</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
