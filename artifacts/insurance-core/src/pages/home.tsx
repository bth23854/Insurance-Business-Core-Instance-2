import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Shield, Search, TrendingUp, Users, Award, ChevronRight, Star } from "lucide-react";
import { formatDate } from "../lib/utils.js";

const STATS = [
  { label: "Assureurs agréés", value: "45+" },
  { label: "Courtiers MINFI", value: "120+" },
  { label: "Clients assurés", value: "8 500+" },
  { label: "Produits disponibles", value: "200+" },
];

export function HomePage() {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/promotions").then(r=>r.json()).then(d=>setPromotions(d.slice(0,3))).catch(()=>{});
    fetch("/api/insurance").then(r=>r.json()).then(d=>setProducts(d.slice(0,6))).catch(()=>{});
  }, []);

  const filtered = products.filter(p=>p.name?.toLowerCase().includes(search.toLowerCase()) || p.type?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      {/* Hero */}
      <section style={{ background: "linear-gradient(135deg, #0E3A6E 0%, #1a5296 100%)" }} className="text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:0.6}}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm mb-6" style={{ background: "rgba(245,166,35,0.2)", color: "#F5A623" }}>
              <Star className="w-4 h-4" /> Plateforme N°1 au Cameroun
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
              Trouvez l'assurance adaptée <br />
              <span style={{ color: "#F5A623" }}>à votre situation</span>
            </h1>
            <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
              Comparez les offres des meilleures compagnies d'assurance agréées MINFI. Rapide, transparent, fiable.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/assurances" className="px-6 py-3 rounded-lg font-semibold text-lg transition-all hover:scale-105" style={{ background: "#F5A623", color: "white" }}>
                Comparer les offres
              </Link>
              <Link href="/inscription" className="px-6 py-3 rounded-lg font-semibold text-lg bg-white/10 hover:bg-white/20 transition-all">
                Créer un compte
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Search */}
      <section className="py-8 px-4 bg-white border-b">
        <div className="max-w-2xl mx-auto">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher une assurance (auto, santé, habitation...)"
                className="w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:outline-none focus:border-blue-900" style={{ borderColor: "#e2e8f0" }} />
            </div>
            <button className="px-5 py-3 rounded-lg font-semibold text-white" style={{ background: "#0E3A6E" }}>Chercher</button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 px-4" style={{ background: "#f8fafc" }}>
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((s,i) => (
            <motion.div key={s.label} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.1}}
              className="bg-white rounded-xl p-5 text-center shadow-sm">
              <p className="text-3xl font-bold mb-1" style={{ color: "#0E3A6E" }}>{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold" style={{ color: "#0E3A6E" }}>Produits d'assurance</h2>
            <Link href="/assurances" className="flex items-center gap-1 text-sm font-medium" style={{ color: "#F5A623" }}>
              Voir tout <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Aucun produit trouvé</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((p,i) => (
                <motion.div key={p.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
                  className="bg-white rounded-xl p-5 shadow-sm border hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-900">{p.name}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-800">{p.type ?? "Général"}</span>
                    </div>
                    <Shield className="w-8 h-8 opacity-20" style={{ color: "#0E3A6E" }} />
                  </div>
                  <p className="text-sm text-gray-500 line-clamp-2 mb-3">{p.description ?? "Produit d'assurance professionnel"}</p>
                  {p.priceMonthly && (
                    <p className="font-bold text-lg" style={{ color: "#0E3A6E" }}>
                      {Number(p.priceMonthly).toLocaleString("fr-CM")} FCFA<span className="text-sm font-normal text-gray-400">/mois</span>
                    </p>
                  )}
                  <Link href="/assurances" className="mt-3 w-full block text-center py-2 rounded-lg text-sm font-medium text-white" style={{ background: "#0E3A6E" }}>
                    En savoir plus
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Promotions */}
      {promotions.length > 0 && (
        <section className="py-12 px-4" style={{ background: "#fff7ed" }}>
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold" style={{ color: "#0E3A6E" }}>Promotions en cours</h2>
              <Link href="/promotions" className="flex items-center gap-1 text-sm font-medium" style={{ color: "#F5A623" }}>
                Voir tout <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {promotions.map((p) => (
                <div key={p.id} className="bg-white rounded-xl p-5 shadow-sm border-l-4" style={{ borderColor: "#F5A623" }}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold">{p.title}</p>
                    {p.discountPercent && (
                      <span className="px-2 py-0.5 rounded-full text-sm font-bold text-white" style={{ background: "#F5A623" }}>-{p.discountPercent}%</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">{p.description}</p>
                  {p.validUntil && <p className="text-xs text-gray-400 mt-2">Jusqu'au {formatDate(p.validUntil)}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-16 px-4 text-white text-center" style={{ background: "#0E3A6E" }}>
        <div className="max-w-2xl mx-auto">
          <Award className="w-12 h-12 mx-auto mb-4" style={{ color: "#F5A623" }} />
          <h2 className="text-3xl font-bold mb-3">Rejoignez InsuranceCore</h2>
          <p className="opacity-80 mb-6">Accédez aux meilleures offres d'assurance, formations, podcasts et bien plus encore.</p>
          <Link href="/inscription" className="inline-block px-8 py-3 rounded-lg font-semibold text-lg" style={{ background: "#F5A623" }}>
            Commencer maintenant
          </Link>
        </div>
      </section>
    </div>
  );
}
