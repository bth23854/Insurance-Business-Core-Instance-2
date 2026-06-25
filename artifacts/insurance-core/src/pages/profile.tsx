import { useState } from "react";
import { motion } from "framer-motion";
import { User, Save, AlertCircle, Check, Key } from "lucide-react";
import { useAuth, apiFetch } from "../hooks/use-auth.js";

export function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ firstName: user?.firstName ?? "", lastName: user?.lastName ?? "", phone: user?.phone ?? "" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState("");
  const [pwSaved, setPwSaved] = useState(false);

  if (!user) return null;

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setSaving(true); setSaved(false);
    try {
      const res = await apiFetch(`/users/${user.id}`, { method: "PATCH", body: JSON.stringify(form) });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      setSaved(true); setTimeout(() => setSaved(false), 3000);
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault(); setPwError(""); setPwSaved(false);
    if (pwForm.next !== pwForm.confirm) { setPwError("Les mots de passe ne correspondent pas"); return; }
    if (pwForm.next.length < 6) { setPwError("6 caractères minimum"); return; }
    setPwSaved(true); setTimeout(() => setPwSaved(false), 3000);
  };

  const ROLE_LABEL: Record<string, string> = {
    admin: "Administrateur", client: "Client", bloggueur: "Bloggueur",
    journaliste: "Journaliste", ecole: "École", compagnie: "Compagnie", professionnel: "Professionnel"
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold" style={{ background: "#0E3A6E" }}>
          {(user.firstName?.[0] ?? user.email[0]).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#0E3A6E" }}>{user.firstName ?? ""} {user.lastName ?? ""}</h1>
          <p className="text-gray-400 text-sm">{user.email}</p>
          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold text-white" style={{ background: "#0E3A6E" }}>
            {ROLE_LABEL[user.role] ?? user.role}
          </span>
        </div>
      </div>

      {/* Profile form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-6 shadow-sm mb-5">
        <h2 className="font-semibold mb-4 flex items-center gap-2" style={{ color: "#0E3A6E" }}>
          <User className="w-5 h-5" /> Informations personnelles
        </h2>
        {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm flex gap-2"><AlertCircle className="w-4 h-4 flex-shrink-0" />{error}</div>}
        {saved && <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-700 text-sm flex gap-2"><Check className="w-4 h-4 flex-shrink-0" />Profil mis à jour !</div>}
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
              <input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })}
                className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
              <input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })}
                className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input value={user.email} disabled className="w-full px-3 py-2.5 border rounded-lg bg-gray-50 text-gray-400 cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+237 6XX XXX XXX"
              className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
          </div>
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-white disabled:opacity-60" style={{ background: "#0E3A6E" }}>
            <Save className="w-4 h-4" /> {saving ? "Enregistrement..." : "Enregistrer"}
          </button>
        </form>
      </motion.div>

      {/* Password form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="font-semibold mb-4 flex items-center gap-2" style={{ color: "#0E3A6E" }}>
          <Key className="w-5 h-5" /> Changer le mot de passe
        </h2>
        {pwError && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm flex gap-2"><AlertCircle className="w-4 h-4 flex-shrink-0" />{pwError}</div>}
        {pwSaved && <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-700 text-sm flex gap-2"><Check className="w-4 h-4 flex-shrink-0" />Mot de passe modifié !</div>}
        <form onSubmit={changePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe actuel</label>
            <input type="password" value={pwForm.current} onChange={e => setPwForm({ ...pwForm, current: e.target.value })}
              className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
            <input type="password" value={pwForm.next} onChange={e => setPwForm({ ...pwForm, next: e.target.value })}
              className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le nouveau mot de passe</label>
            <input type="password" value={pwForm.confirm} onChange={e => setPwForm({ ...pwForm, confirm: e.target.value })}
              className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
          </div>
          <button type="submit" className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-white" style={{ background: "#F5A623" }}>
            <Key className="w-4 h-4" /> Changer le mot de passe
          </button>
        </form>
      </motion.div>
    </div>
  );
}
