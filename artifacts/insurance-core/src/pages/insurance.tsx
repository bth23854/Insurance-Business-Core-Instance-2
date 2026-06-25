import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Shield, Search, ChevronRight } from "lucide-react";

const TYPES = ["Tous", "Auto", "Santé", "Habitation", "Vie", "Voyage", "Professionnel"];

export function InsurancePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tous");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/insurance").then(r => r.json()).then(d => { setProducts(Array.isArray(d) ? d : []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = products.filter(p => {
    const matchSearch = p.name?.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "Tous" || p.type === typeFilter;
    return matchSearch && matchType;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: "#0E3A6E" }}>Produits d'assurance</h1>
        <p className="text-gray-500">Comparez les offres des assureurs agréés MINFI au Cameroun</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..."
            className="w-full pl-9 pr-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {TYPES.map(t => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${typeFilter === t ? "text-white" : "bg-white border text-gray-600 hover:border-blue-900"}`}
              style={typeFilter === t ? { background: "#0E3A6E" } : {}}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Aucun produit trouvé</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-400 mb-4">{filtered.length} produit{filtered.length > 1 ? "s" : ""} trouvé{filtered.length > 1 ? "s" : ""}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all border flex flex-col">
                {/* Card top accent */}
                <div className="h-1.5 rounded-t-xl" style={{ background: "linear-gradient(90deg, #0E3A6E, #F5A623)" }} />
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#e0eaf5" }}>
                      <Shield className="w-6 h-6" style={{ color: "#0E3A6E" }} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 leading-tight">{p.name}</p>
                      {p.type && (
                        <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: "#e0eaf5", color: "#0E3A6E" }}>{p.type}</span>
                      )}
                    </div>
                  </div>

                  {p.description && <p className="text-sm text-gray-500 line-clamp-2 mb-3">{p.description}</p>}

                  {p.coverage && (
                    <div className="bg-gray-50 rounded-lg p-3 mb-3">
                      <p className="text-xs font-semibold text-gray-600 mb-1">Couverture</p>
                      <p className="text-xs text-gray-500 line-clamp-2">{p.coverage}</p>
                    </div>
                  )}

                  {p.priceMonthly && (
                    <p className="font-bold text-2xl mt-auto mb-4" style={{ color: "#0E3A6E" }}>
                      {Number(p.priceMonthly).toLocaleString("fr-CM")}
                      <span className="text-sm font-normal text-gray-400"> FCFA/mois</span>
                    </p>
                  )}

                  <Link href={`/souscrire?product=${p.id}`}
                    className="w-full py-2.5 rounded-xl text-sm font-semibold text-white text-center flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
                    style={{ background: "#F5A623" }}>
                    Souscrire maintenant <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
