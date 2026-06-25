import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { BookOpen, Clock, Star, Search, Users } from "lucide-react";
import { formatDate } from "../lib/utils.js";

const LEVELS = ["Tous", "Débutant", "Intermédiaire", "Avancé"];

export function FormationsPage() {
  const [formations, setFormations] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("Tous");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/formations").then(r => r.json()).then(d => { setFormations(Array.isArray(d) ? d : []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = formations.filter(f => {
    const matchSearch = f.title?.toLowerCase().includes(search.toLowerCase()) || f.description?.toLowerCase().includes(search.toLowerCase());
    const matchLevel = level === "Tous" || f.level === level;
    return matchSearch && matchLevel;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: "#0E3A6E" }}>Formations</h1>
        <p className="text-gray-500">Développez vos compétences en assurance avec nos formations professionnelles</p>
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher une formation..."
              className="w-full pl-9 pr-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
          </div>
          <div className="flex gap-2">
            {LEVELS.map(l => (
              <button key={l} onClick={() => setLevel(l)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${level === l ? "text-white" : "bg-white border text-gray-600 hover:border-blue-900"}`}
                style={level === l ? { background: "#0E3A6E" } : {}}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-56 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Aucune formation trouvée</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((f, i) => (
            <motion.div key={f.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border">
              {f.imageUrl ? (
                <img src={f.imageUrl} alt={f.title} className="w-full h-40 object-cover" />
              ) : (
                <div className="w-full h-40 flex items-center justify-center" style={{ background: "linear-gradient(135deg,#0E3A6E,#1a5296)" }}>
                  <BookOpen className="w-12 h-12 text-white opacity-50" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  {f.category && <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#e0eaf5", color: "#0E3A6E" }}>{f.category}</span>}
                  {f.level && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${f.level === "Débutant" ? "bg-green-100 text-green-700" : f.level === "Intermédiaire" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>
                      {f.level}
                    </span>
                  )}
                </div>
                <h3 className="font-semibold mb-1 line-clamp-2">{f.title}</h3>
                {f.description && <p className="text-xs text-gray-400 line-clamp-2 mb-3">{f.description}</p>}
                <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
                  {f.duration && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{f.duration}</span>}
                  {f.price && <span className="font-bold text-sm" style={{ color: "#0E3A6E" }}>{Number(f.price).toLocaleString("fr-CM")} FCFA</span>}
                </div>
                <button className="w-full py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{ background: "#F5A623" }}>
                  S'inscrire
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
