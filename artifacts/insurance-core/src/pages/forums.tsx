import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { MessageSquare, Pin, Lock, Plus, AlertCircle } from "lucide-react";
import { formatDate } from "../lib/utils.js";
import { useAuth, apiFetch } from "../hooks/use-auth.js";

export function ForumsPage() {
  const { user } = useAuth();
  const [forums, setForums] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/forums").then(r=>r.json()).then(d=>{setForums(Array.isArray(d)?d:[]); setLoading(false);}).catch(()=>setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    try {
      const res = await apiFetch("/forums", { method:"POST", body: JSON.stringify(form) });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
      const created = await res.json();
      setForums([created, ...forums]); setShowCreate(false); setForm({ title:"", description:"", category:"" });
    } catch(err:any) { setError(err.message); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1" style={{ color:"#0E3A6E" }}>Forums</h1>
          <p className="text-gray-500">Discussions communautaires sur l'assurance au Cameroun</p>
        </div>
        {user && <button onClick={()=>setShowCreate(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ background:"#0E3A6E" }}><Plus className="w-4 h-4"/>Nouveau forum</button>}
      </div>

      {showCreate && (
        <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="bg-white rounded-xl p-5 shadow-sm border-l-4 mb-6" style={{ borderColor:"#0E3A6E" }}>
          <h3 className="font-semibold mb-4" style={{ color:"#0E3A6E" }}>Créer un forum</h3>
          {error && <div className="mb-3 p-2 rounded bg-red-50 text-red-600 text-sm flex gap-2"><AlertCircle className="w-4 h-4"/>{error}</div>}
          <form onSubmit={handleCreate} className="space-y-3">
            <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required placeholder="Titre du forum" className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
            <input value={form.category} onChange={e=>setForm({...form,category:e.target.value}) } placeholder="Catégorie (ex: Auto, Santé...)" className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
            <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Description" rows={2} className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 resize-none" />
            <div className="flex gap-2"><button type="button" onClick={()=>setShowCreate(false)} className="px-4 py-2 rounded-lg border text-sm hover:bg-gray-50">Annuler</button><button type="submit" className="px-4 py-2 rounded-lg text-white text-sm" style={{ background:"#0E3A6E" }}>Créer</button></div>
          </form>
        </motion.div>
      )}

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse"/>)}</div>
      ) : forums.length === 0 ? (
        <div className="text-center py-16 text-gray-400"><MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30"/><p>Aucun forum</p></div>
      ) : (
        <div className="space-y-3">
          {forums.map((f,i)=>(
            <motion.div key={f.id} initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:i*0.04}}
              className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {f.pinned && <Pin className="w-4 h-4" style={{ color:"#F5A623" }}/>}
                    {f.closed && <Lock className="w-4 h-4 text-gray-400"/>}
                    <Link href={`/forums/${f.id}`} className="font-semibold hover:underline">{f.title}</Link>
                  </div>
                  <p className="text-sm text-gray-500 line-clamp-1">{f.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                    {f.category && <span className="px-2 py-0.5 rounded bg-gray-100">{f.category}</span>}
                    <span><MessageSquare className="w-3 h-3 inline mr-1"/>{f.postsCount ?? 0} réponses</span>
                    <span>{formatDate(f.createdAt)}</span>
                  </div>
                </div>
                <Link href={`/forums/${f.id}`} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white flex-shrink-0" style={{ background:"#0E3A6E" }}>Voir</Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
