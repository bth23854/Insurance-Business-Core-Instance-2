import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, MessageSquare, Send, AlertCircle } from "lucide-react";
import { formatDate } from "../lib/utils.js";
import { useAuth, apiFetch } from "../hooks/use-auth.js";

export function ForumDetailPage() {
  const [, params] = useRoute("/forums/:id");
  const { user } = useAuth();
  const [forum, setForum] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    if (!params?.id) return;
    fetch(`/api/forums/${params.id}`).then(r=>r.json()).then(d=>{setForum(d); setLoading(false);}).catch(()=>setLoading(false));
  };

  useEffect(load, [params?.id]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault(); if (!content.trim()) return;
    setSubmitting(true); setError("");
    try {
      const res = await apiFetch(`/forums/${params?.id}/posts`, { method:"POST", body: JSON.stringify({ content }) });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
      setContent(""); load();
    } catch(err:any) { setError(err.message); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-12"><div className="h-8 bg-gray-100 rounded w-2/3 mb-6 animate-pulse"/><div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse"/>)}</div></div>;
  if (!forum || forum.error) return <div className="text-center py-20 text-gray-400">Forum introuvable</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link href="/forums" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6"><ArrowLeft className="w-4 h-4"/>Forums</Link>
      <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
        <h1 className="text-2xl font-bold mb-1" style={{ color:"#0E3A6E" }}>{forum.title}</h1>
        {forum.description && <p className="text-gray-500 text-sm">{forum.description}</p>}
        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
          {forum.category && <span className="px-2 py-0.5 rounded bg-gray-100">{forum.category}</span>}
          <span>{(forum.posts?.length ?? 0)} réponses</span>
          <span>{formatDate(forum.createdAt)}</span>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        {(forum.posts ?? []).length === 0
          ? <div className="text-center py-8 text-gray-400"><MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30"/><p className="text-sm">Aucune réponse. Soyez le premier !</p></div>
          : forum.posts.map((p:any) => (
            <div key={p.id} className="bg-white rounded-xl p-4 shadow-sm">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{p.content}</p>
              <p className="text-xs text-gray-400 mt-2">{formatDate(p.createdAt)}</p>
            </div>
          ))}
      </div>

      {user ? (
        <div className="bg-white rounded-xl p-4 shadow-sm">
          {error && <div className="mb-3 p-2 rounded bg-red-50 text-red-600 text-sm flex gap-2"><AlertCircle className="w-4 h-4"/>{error}</div>}
          <form onSubmit={handlePost} className="flex gap-2">
            <textarea value={content} onChange={e=>setContent(e.target.value)} placeholder="Votre réponse..." rows={2} className="flex-1 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 resize-none" />
            <button type="submit" disabled={submitting||!content.trim()} className="px-4 py-2 rounded-lg text-white self-end disabled:opacity-50" style={{ background:"#0E3A6E" }}>
              <Send className="w-4 h-4"/>
            </button>
          </form>
        </div>
      ) : (
        <div className="text-center p-4 bg-blue-50 rounded-xl text-sm">
          <Link href="/connexion" className="font-semibold" style={{ color:"#0E3A6E" }}>Connectez-vous</Link> pour répondre
        </div>
      )}
    </div>
  );
}
