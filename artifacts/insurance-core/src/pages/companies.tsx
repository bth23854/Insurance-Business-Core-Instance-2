import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Building2, MapPin, Search } from "lucide-react";

export function CompaniesPage() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [brokers, setBrokers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"compagnies" | "courtiers">("compagnies");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/companies").then(r => r.json()).catch(() => []),
      fetch("/api/brokers").then(r => r.json()).catch(() => []),
    ]).then(([c, b]) => {
      setCompanies(Array.isArray(c) ? c : []);
      setBrokers(Array.isArray(b) ? b : []);
      setLoading(false);
    });
  }, []);

  const filteredCompanies = companies.filter(c => c.name?.toLowerCase().includes(search.toLowerCase()) || c.city?.toLowerCase().includes(search.toLowerCase()));
  const filteredBrokers = brokers.filter(b => b.companyName?.toLowerCase().includes(search.toLowerCase()) || b.city?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: "#0E3A6E" }}>Acteurs du marché</h1>
        <p className="text-gray-500">Compagnies d'assurance et courtiers agréés MINFI au Cameroun</p>
        <div className="relative mt-4 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..."
            className="w-full pl-9 pr-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b">
        {(["compagnies", "courtiers"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors ${tab === t ? "border-blue-900 text-blue-900" : "-mb-px border-transparent text-gray-500 hover:text-gray-700"}`}>
            {t === "compagnies" ? `Compagnies (${filteredCompanies.length})` : `Courtiers (${filteredBrokers.length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : tab === "compagnies" ? (
        filteredCompanies.length === 0 ? (
          <div className="text-center py-16 text-gray-400"><Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Aucune compagnie enregistrée</p></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredCompanies.map((c, i) => (
              <motion.div key={c.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-white rounded-xl p-4 shadow-sm border hover:shadow-md transition-shadow flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#e0eaf5" }}>
                  {c.logo ? <img src={c.logo} alt={c.name} className="w-10 h-10 object-contain rounded" /> : <Building2 className="w-6 h-6" style={{ color: "#0E3A6E" }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{c.name}</p>
                  {c.registrationNumber && <p className="text-xs text-gray-400">N° {c.registrationNumber}</p>}
                  {(c.city || c.address) && (
                    <p className="flex items-center gap-1 text-xs text-gray-400 mt-1"><MapPin className="w-3 h-3" />{[c.address, c.city].filter(Boolean).join(", ")}</p>
                  )}
                  <span className={`inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full ${c.verified ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {c.verified ? "✓ Agréé MINFI" : "En attente"}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )
      ) : (
        filteredBrokers.length === 0 ? (
          <div className="text-center py-16 text-gray-400"><Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Aucun courtier enregistré</p></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredBrokers.map((b, i) => (
              <motion.div key={b.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-white rounded-xl p-4 shadow-sm border hover:shadow-md transition-shadow">
                <p className="font-semibold">{b.companyName ?? "Courtier indépendant"}</p>
                {b.licenseNumber && <p className="text-xs text-gray-400">Licence : {b.licenseNumber}</p>}
                {(b.city || b.address) && (
                  <p className="flex items-center gap-1 text-xs text-gray-400 mt-1"><MapPin className="w-3 h-3" />{[b.address, b.city].filter(Boolean).join(", ")}</p>
                )}
                <span className={`inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full ${b.verified ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {b.verified ? "✓ Vérifié" : "Non vérifié"}
                </span>
              </motion.div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
