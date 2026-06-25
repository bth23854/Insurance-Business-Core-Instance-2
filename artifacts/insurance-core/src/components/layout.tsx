import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth, apiFetch } from "../hooks/use-auth.js";
import { Menu, X, Bell, ChevronDown, LogOut, LayoutDashboard, Shield, User, FileText, BookOpen, Building2 } from "lucide-react";

const NAV_LINKS = [
  { label: "Assurances", href: "/assurances" },
  { label: "Promotions", href: "/promotions" },
  { label: "Acteurs", href: "/acteurs" },
  {
    label: "ÉDUCATION",
    children: [
      { label: "Blog", href: "/blog" },
      { label: "Podcasts", href: "/podcasts" },
      { label: "Formations", href: "/formations" },
      { label: "Forums", href: "/forums" },
      { label: "Newsletters", href: "/newsletters" },
    ],
  },
  { label: "Chat", href: "/chat" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [eduOpen, setEduOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    const poll = async () => {
      try {
        const res = await apiFetch("/notifications/unread-count");
        if (res.ok) { const d = await res.json(); setUnread(d.count ?? 0); }
      } catch {}
    };
    poll();
    const id = setInterval(poll, 15_000);
    return () => clearInterval(id);
  }, [user]);

  // Close dropdowns when navigating
  useEffect(() => { setMobileOpen(false); setEduOpen(false); setUserMenuOpen(false); }, [location]);

  return (
    <div className="min-h-screen flex flex-col">
      <header style={{ background: "#0E3A6E" }} className="text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl flex-shrink-0">
            <Shield className="w-7 h-7" style={{ color: "#F5A623" }} />
            <span className="hidden sm:inline">InsuranceCore</span>
            <span className="sm:hidden">IC</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {NAV_LINKS.map((item) =>
              item.children ? (
                <div key={item.label} className="relative">
                  <button
                    onClick={() => setEduOpen(!eduOpen)}
                    onBlur={() => setTimeout(() => setEduOpen(false), 150)}
                    className="flex items-center gap-1 px-3 py-2 rounded text-sm font-medium hover:bg-white/10">
                    {item.label} <ChevronDown className={`w-3.5 h-3.5 transition-transform ${eduOpen ? "rotate-180" : ""}`} />
                  </button>
                  {eduOpen && (
                    <div className="absolute top-full left-0 mt-1 bg-white rounded-xl shadow-xl py-2 min-w-[170px] z-50 border">
                      {item.children.map((c) => (
                        <Link key={c.href} href={c.href}
                          className="flex items-center gap-2 px-4 py-2.5 text-gray-700 hover:bg-blue-50 text-sm">
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link key={item.href} href={item.href!}
                  className={`px-3 py-2 rounded text-sm font-medium transition-colors ${location === item.href ? "bg-white/20" : "hover:bg-white/10"}`}>
                  {item.label}
                </Link>
              )
            )}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-1.5">
            {user ? (
              <>
                {/* Souscrire CTA */}
                <Link href="/souscrire" className="hidden md:flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold" style={{ background: "#F5A623" }}>
                  Souscrire
                </Link>

                {/* Bell */}
                <Link href="/notifications" className="relative p-2 rounded-lg hover:bg-white/10">
                  <Bell className="w-5 h-5" />
                  {unread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center" style={{ background: "#F5A623" }}>
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </Link>

                {/* User menu */}
                <div className="relative">
                  <button onClick={() => setUserMenuOpen(!userMenuOpen)} onBlur={() => setTimeout(() => setUserMenuOpen(false), 150)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-sm">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs" style={{ background: "#F5A623" }}>
                      {(user.firstName?.[0] ?? user.email[0]).toUpperCase()}
                    </div>
                    <span className="hidden sm:inline max-w-[100px] truncate">{user.firstName ?? user.email.split("@")[0]}</span>
                    <ChevronDown className="w-3.5 h-3.5 hidden sm:block" />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute top-full right-0 mt-1 bg-white rounded-xl shadow-xl py-2 min-w-[180px] z-50 border">
                      <Link href="/tableau-de-bord" className="flex items-center gap-2.5 px-4 py-2.5 text-gray-700 hover:bg-blue-50 text-sm">
                        <LayoutDashboard className="w-4 h-4" /> Tableau de bord
                      </Link>
                      <Link href="/profil" className="flex items-center gap-2.5 px-4 py-2.5 text-gray-700 hover:bg-blue-50 text-sm">
                        <User className="w-4 h-4" /> Mon profil
                      </Link>
                      <Link href="/documents" className="flex items-center gap-2.5 px-4 py-2.5 text-gray-700 hover:bg-blue-50 text-sm">
                        <FileText className="w-4 h-4" /> Mes documents
                      </Link>
                      <Link href="/souscrire" className="flex items-center gap-2.5 px-4 py-2.5 text-gray-700 hover:bg-blue-50 text-sm">
                        <Shield className="w-4 h-4" /> Souscrire
                      </Link>
                      <div className="border-t my-1" />
                      <button onClick={logout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-red-500 hover:bg-red-50 text-sm">
                        <LogOut className="w-4 h-4" /> Déconnexion
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/connexion" className="px-3 py-1.5 text-sm rounded-lg hover:bg-white/10">Connexion</Link>
                <Link href="/inscription" className="px-3 py-1.5 text-sm font-semibold rounded-lg" style={{ background: "#F5A623" }}>S'inscrire</Link>
              </>
            )}

            {/* Mobile hamburger */}
            <button className="lg:hidden p-2 rounded-lg hover:bg-white/10" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-white/20 px-4 pb-4 pt-2 space-y-0.5">
            {NAV_LINKS.map((item) =>
              item.children ? (
                <div key={item.label}>
                  <p className="px-2 py-1 text-xs uppercase tracking-wider opacity-50 mt-2">{item.label}</p>
                  {item.children.map((c) => (
                    <Link key={c.href} href={c.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10">{c.label}</Link>
                  ))}
                </div>
              ) : (
                <Link key={item.href} href={item.href!} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10">{item.label}</Link>
              )
            )}
            {user && (
              <>
                <div className="border-t border-white/20 my-2" />
                <Link href="/souscrire" className="block px-3 py-2 rounded-lg text-sm font-semibold" style={{ color: "#F5A623" }}>Souscrire une assurance</Link>
                <Link href="/tableau-de-bord" className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10">Tableau de bord</Link>
                <Link href="/profil" className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10">Mon profil</Link>
                <Link href="/documents" className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10">Mes documents</Link>
                <button onClick={logout} className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-300 hover:bg-white/10">Déconnexion</button>
              </>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer style={{ background: "#0E3A6E" }} className="text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 font-bold text-lg mb-3">
              <Shield className="w-5 h-5" style={{ color: "#F5A623" }} />
              InsuranceCore
            </div>
            <p className="text-sm opacity-70 leading-relaxed">Plateforme multi-tenant d'assurance professionnelle pour le Cameroun. Agréé MINFI.</p>
          </div>
          <div>
            <p className="font-semibold mb-3 text-sm uppercase tracking-wider opacity-60">Produits</p>
            <div className="space-y-2">
              {[{l:"Assurances",h:"/assurances"},{l:"Souscrire",h:"/souscrire"},{l:"Promotions",h:"/promotions"},{l:"Acteurs",h:"/acteurs"}].map(i=>(
                <Link key={i.h} href={i.h} className="block text-sm opacity-70 hover:opacity-100 transition-opacity">{i.l}</Link>
              ))}
            </div>
          </div>
          <div>
            <p className="font-semibold mb-3 text-sm uppercase tracking-wider opacity-60">Éducation</p>
            <div className="space-y-2">
              {[{l:"Blog",h:"/blog"},{l:"Podcasts",h:"/podcasts"},{l:"Formations",h:"/formations"},{l:"Forums",h:"/forums"}].map(i=>(
                <Link key={i.h} href={i.h} className="block text-sm opacity-70 hover:opacity-100 transition-opacity">{i.l}</Link>
              ))}
            </div>
          </div>
          <div>
            <p className="font-semibold mb-3 text-sm uppercase tracking-wider opacity-60">Contact</p>
            <div className="space-y-1.5 text-sm opacity-70">
              <p>contact@insurancecore.cm</p>
              <p>+237 6XX XXX XXX</p>
              <p>Yaoundé, Cameroun</p>
              <p className="mt-3 text-xs">Agréé MINFI N° 001/2024</p>
            </div>
          </div>
        </div>
        <div className="border-t border-white/15 text-center text-xs py-4 opacity-40">
          © {new Date().getFullYear()} InsuranceCore Cameroun. Tous droits réservés.
        </div>
      </footer>
    </div>
  );
}
