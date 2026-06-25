import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Upload, FileText, Trash2, AlertCircle, Check, File } from "lucide-react";
import { useAuth, apiFetch } from "../hooks/use-auth.js";
import { useEffect } from "react";

const DOC_TYPES = ["CNI", "Passeport", "Justificatif de domicile", "Bulletin de salaire", "Carte grise", "Dossier médical", "Autre"];

export function DocumentsPage() {
  const { user } = useAuth();
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [docType, setDocType] = useState(DOC_TYPES[0]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const loadDocs = () => {
    apiFetch("/documents").then(r => r.json()).then(d => { setDocs(Array.isArray(d) ? d : []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { if (user) loadDocs(); }, [user]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setSuccess("");
    const file = fileRef.current?.files?.[0];
    if (!file) { setError("Sélectionnez un fichier"); return; }
    if (file.size > 10 * 1024 * 1024) { setError("Fichier trop volumineux (max 10 Mo)"); return; }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("docType", docType);
      const token = localStorage.getItem("insurancecore_token");
      const res = await fetch("/api/documents/upload", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: formData });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      setSuccess("Document uploadé avec succès !");
      if (fileRef.current) fileRef.current.value = "";
      loadDocs();
    } catch (err: any) { setError(err.message); }
    finally { setUploading(false); }
  };

  const handleDelete = async (id: number) => {
    await apiFetch(`/documents/${id}`, { method: "DELETE" });
    setDocs(docs.filter(d => d.id !== id));
    setDeleteId(null);
  };

  const EXT_ICON: Record<string, string> = { pdf: "📄", png: "🖼", jpg: "🖼", jpeg: "🖼", doc: "📝", docx: "📝" };
  const getExt = (url: string) => url?.split(".").pop()?.toLowerCase() ?? "";

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: "#0E3A6E" }}>Mes documents</h1>
        <p className="text-gray-500">Gérez vos pièces justificatives pour vos souscriptions d'assurance</p>
      </div>

      {/* Upload form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-5 shadow-sm mb-6">
        <h2 className="font-semibold mb-4" style={{ color: "#0E3A6E" }}>Ajouter un document</h2>
        {error && <div className="mb-3 p-3 rounded-lg bg-red-50 text-red-600 text-sm flex gap-2"><AlertCircle className="w-4 h-4 flex-shrink-0" />{error}</div>}
        {success && <div className="mb-3 p-3 rounded-lg bg-green-50 text-green-700 text-sm flex gap-2"><Check className="w-4 h-4 flex-shrink-0" />{success}</div>}
        <form onSubmit={handleUpload} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type de document</label>
            <select value={docType} onChange={e => setDocType(e.target.value)} className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 bg-white">
              {DOC_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fichier (PDF, image, max 10 Mo)</label>
            <div className="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer hover:border-blue-900 transition-colors" onClick={() => fileRef.current?.click()}
              style={{ borderColor: "#e2e8f0" }}>
              <Upload className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm text-gray-500">Cliquez pour sélectionner un fichier</p>
              <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG — max 10 Mo</p>
              <input type="file" ref={fileRef} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" className="hidden" />
            </div>
          </div>
          <button type="submit" disabled={uploading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-white disabled:opacity-60" style={{ background: "#0E3A6E" }}>
            <Upload className="w-4 h-4" /> {uploading ? "Upload en cours..." : "Uploader"}
          </button>
        </form>
      </motion.div>

      {/* Documents list */}
      <div>
        <h2 className="font-semibold mb-3" style={{ color: "#0E3A6E" }}>Documents enregistrés ({docs.length})</h2>
        {loading ? (
          <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
        ) : docs.length === 0 ? (
          <div className="text-center py-12 text-gray-400"><FileText className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Aucun document</p></div>
        ) : (
          <div className="space-y-2">
            {docs.map((doc, i) => (
              <motion.div key={doc.id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
                <div className="text-2xl">{EXT_ICON[getExt(doc.fileUrl)] ?? "📁"}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{doc.docType}</p>
                  <p className="text-xs text-gray-400 truncate">{doc.fileUrl?.split("/").pop()}</p>
                  <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${doc.status === "verified" ? "bg-green-100 text-green-700" : doc.status === "rejected" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-500"}`}>
                    {doc.status === "verified" ? "✓ Vérifié" : doc.status === "rejected" ? "✗ Refusé" : "En attente"}
                  </span>
                </div>
                <div className="flex gap-2">
                  <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="p-2 rounded-lg hover:bg-blue-50 text-blue-600" title="Voir">
                    <File className="w-4 h-4" />
                  </a>
                  <button onClick={() => setDeleteId(doc.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-400" title="Supprimer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="font-bold text-lg mb-2">Supprimer ce document ?</h3>
            <p className="text-gray-500 text-sm mb-5">Cette action est irréversible.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 rounded-lg border font-medium hover:bg-gray-50">Annuler</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 rounded-lg font-medium text-white bg-red-600 hover:bg-red-700">Supprimer</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
