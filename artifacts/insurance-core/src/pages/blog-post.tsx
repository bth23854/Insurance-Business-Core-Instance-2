import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Calendar, Eye, Tag } from "lucide-react";
import { formatDate } from "../lib/utils.js";

export function BlogPostPage() {
  const [, params] = useRoute("/blog/:id");
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/blog/${params.id}`).then(r=>r.json()).then(d=>{setPost(d); setLoading(false);}).catch(()=>setLoading(false));
  }, [params?.id]);

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-12"><div className="h-8 bg-gray-100 rounded w-3/4 mb-4 animate-pulse"/><div className="h-64 bg-gray-100 rounded animate-pulse"/></div>;
  if (!post || post.error) return <div className="text-center py-20 text-gray-400">Article introuvable</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Retour au blog
      </Link>
      {post.imageUrl && <img src={post.imageUrl} alt={post.title} className="w-full h-64 object-cover rounded-xl mb-6" />}
      <div className="flex items-center gap-3 mb-3 flex-wrap">
        {post.category && <span className="text-xs font-medium px-2 py-1 rounded-full" style={{ background:"#e0eaf5",color:"#0E3A6E" }}><Tag className="w-3 h-3 inline mr-1"/>{post.category}</span>}
        <span className="flex items-center gap-1 text-xs text-gray-400"><Calendar className="w-3 h-3"/>{formatDate(post.createdAt)}</span>
        <span className="flex items-center gap-1 text-xs text-gray-400"><Eye className="w-3 h-3"/>{post.views} vues</span>
      </div>
      <h1 className="text-3xl font-bold mb-4" style={{ color: "#0E3A6E" }}>{post.title}</h1>
      {post.excerpt && <p className="text-lg text-gray-500 mb-6 italic">{post.excerpt}</p>}
      <div className="prose max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">{post.content}</div>
      {post.tags && <div className="mt-6 pt-4 border-t"><p className="text-sm text-gray-400">Tags: {post.tags}</p></div>}
    </div>
  );
}
