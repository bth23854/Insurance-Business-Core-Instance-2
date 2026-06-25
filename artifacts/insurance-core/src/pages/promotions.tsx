import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Tag, Calendar, Percent } from "lucide-react";
import { formatDate } from "../lib/utils.js";

export function PromotionsPage() {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/promotions").then(r=>r.json()).then(d=>{setPromotions(Array.isArray(d)?d:[]); setLoading(false);}).catch(()=>setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color:"#0E3A6E" }}>Promotions</h1>
        <p className="text-gray-500">Offres spéciales et réductions des compagnies d'assurance</p>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{[1,2,3,4].map(i=><div key={i} className="h-36 bg-gray-100 rounded-xl animate-pulse"/>)}</div>
      ) : promotions.length === 0 ? (
        <div className="text-center py-16 text-gray-400"><Tag className="w-12 h-12 mx-auto mb-3 opacity-30"/><p>Aucune promotion active</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {promotions.map((p,i) => (
            <motion.div key={p.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
              className="bg-white rounded-xl p-5 shadow-sm border-l-4" style={{ borderColor:"#F5A623" }}>
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-lg">{p.title}</h3>
                {p.discountPercent && (
                  <span className="flex items-center gap-1 px-2 py-1 rounded-full text-sm font-bold text-white" style={{ background:"#F5A623" }}>
                    <Percent className="w-3 h-3"/>-{p.discountPercent}%
                  </span>
                )}
              </div>
              {p.description && <p className="text-sm text-gray-500 mb-3">{p.description}</p>}
              {p.validUntil && (
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Calendar className="w-3 h-3"/>
                  Valable jusqu'au {formatDate(p.validUntil)}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
