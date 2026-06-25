import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Send, AlertCircle, Check } from "lucide-react";
import { formatDate } from "../lib/utils.js";

export function NewslettersPage() {
  const [newsletters, setNewsletters] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [subError, setSubError] = useState("");

  useEffect(() => {
    fetch("/api/newsletters").then(r=>r.json()).then(d=>{setNewsletters(Array.isArray(d)?d:[]); setLoading(false);}).catch(()=>setLoading(false));
  }, []);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault(); setSubError("");
    try {
      const res = await fetch("/api/newsletters/subscribe", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ email }) });
      if (res.ok) { setSubscribed(true); }
      else { const d = await res.json(); setSubError(d.error ?? "Erreur"); }
    } catch { setSubError("Erreur de connexion"); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color:"#0E3A6E" }}>Newsletters</h1>
        <p className="text-gray-500">Restez informé des actualités de l'assurance au Cameroun</p>
      </div>

      {/* Subscribe */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 rounded-2xl p-6 mb-8 text-white">
        <h2 className="text-xl font-bold mb-1">Abonnez-vous à notre newsletter</h2>
        <p className="opacity-80 text-sm mb-4">Recevez les dernières actualités et conseils directement dans votre boîte mail.</p>
        {subscribed ? (
          <div className="flex items-center gap-2 text-green-300"><Check className="w-5 h-5"/>Vous êtes abonné ! Merci.</div>
        ) : (
          <form onSubmit={subscribe} className="flex gap-2">
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="votre@email.com"
              className="flex-1 px-3 py-2.5 rounded-lg text-gray-900 text-sm focus:outline-none" />
            <button type="submit" className="px-4 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-1.5" style={{ background:"#F5A623" }}>
              <Send className="w-4 h-4"/>S'abonner
            </button>
          </form>
        )}
        {subError && <p className="text-red-300 text-sm mt-2 flex items-center gap-1"><AlertCircle className="w-4 h-4"/>{subError}</p>}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">{[1,2].map(i=><div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse"/>)}</div>
      ) : newsletters.length === 0 ? (
        <div className="text-center py-12 text-gray-400"><Mail className="w-12 h-12 mx-auto mb-3 opacity-30"/><p>Aucune newsletter publiée</p></div>
      ) : (
        <div className="space-y-4">
          {newsletters.map((n,i)=>(
            <motion.div key={n.id} initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
              className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-lg mb-1">{n.title}</h3>
              <p className="text-sm text-gray-500 line-clamp-2">{n.content}</p>
              <p className="text-xs text-gray-400 mt-2">{formatDate(n.publishedAt)}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
