import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { FileText, Search, Clock, Eye } from "lucide-react";
import { formatDate } from "../lib/utils.js";

export function BlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/blog").then(r=>r.json()).then(d=>{setPosts(Array.isArray(d)?d:[]); setLoading(false);}).catch(()=>setLoading(false));
  }, []);

  const filtered = posts.filter(p=>p.title?.toLowerCase().includes(search.toLowerCase())||p.category?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: "#0E3A6E" }}>Blog InsuranceCore</h1>
        <p className="text-gray-500">Actualités, analyses et conseils sur l'assurance au Cameroun</p>
        <div className="relative mt-4 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher un article..." className="w-full pl-9 pr-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{[1,2,3,4].map(i=><div key={i} className="h-48 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Aucun article trouvé</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((p,i) => (
            <motion.div key={p.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
              className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              {p.imageUrl && <img src={p.imageUrl} alt={p.title} className="w-full h-40 object-cover" />}
              <div className="p-5">
                {p.category && <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background:"#e0eaf5",color:"#0E3A6E" }}>{p.category}</span>}
                <h2 className="font-bold text-lg mt-2 mb-2 line-clamp-2">{p.title}</h2>
                {p.excerpt && <p className="text-sm text-gray-500 line-clamp-2 mb-3">{p.excerpt}</p>}
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(p.createdAt)}</div>
                  <div className="flex items-center gap-1"><Eye className="w-3 h-3" />{p.views ?? 0} vues</div>
                </div>
                <Link href={`/blog/${p.id}`} className="mt-3 block w-full text-center py-2 rounded-lg text-sm font-medium text-white" style={{ background: "#0E3A6E" }}>
                  Lire la suite
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
