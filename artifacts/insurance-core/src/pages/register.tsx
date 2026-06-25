import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Shield, AlertCircle, Check } from "lucide-react";
import { useAuth } from "../hooks/use-auth.js";

const PROFILES = [
  { value: "client", label: "Client", desc: "Je recherche des assurances" },
  { value: "compagnie", label: "Compagnie", desc: "Je suis une compagnie d'assurance" },
  { value: "bloggueur", label: "Bloggueur", desc: "Je publie du contenu" },
  { value: "journaliste", label: "Journaliste", desc: "Je couvre l'actualité" },
  { value: "ecole", label: "École", desc: "Établissement de formation" },
  { value: "professionnel", label: "Professionnel", desc: "Courtier / expert" },
];

export function RegisterPage() {
  const { register } = useAuth();
  const [, navigate] = useLocation();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState("client");
  const [form, setForm] = useState({ email: "", password: "", firstName: "", lastName: "", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    try { await register({ ...form, role }); navigate("/tableau-de-bord"); }
    catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: "linear-gradient(135deg, #0E3A6E 0%, #1a5296 100%)" }}>
      <motion.div initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4" style={{ background: "#0E3A6E" }}>
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: "#0E3A6E" }}>Créer un compte</h1>
          <div className="flex items-center justify-center gap-2 mt-3">
            {[1,2].map(s=>(
              <div key={s} className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step>=s?"text-white":"text-gray-400 bg-gray-100"}`} style={step>=s?{background:"#0E3A6E"}:{}}>
                {step>s?<Check className="w-4 h-4"/>:s}
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 flex items-center gap-2 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        {step === 1 && (
          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">Choisissez votre profil :</p>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {PROFILES.map((p) => (
                <button key={p.value} onClick={()=>setRole(p.value)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${role===p.value?"border-blue-900 bg-blue-50":"border-gray-200 hover:border-blue-300"}`}>
                  <p className="font-semibold text-sm" style={{ color: "#0E3A6E" }}>{p.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{p.desc}</p>
                </button>
              ))}
            </div>
            <button onClick={()=>setStep(2)} className="w-full py-3 rounded-lg font-semibold text-white" style={{ background: "#0E3A6E" }}>
              Continuer
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                <input value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})}
                  className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" placeholder="Jean" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                <input value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})}
                  className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" placeholder="Dupont" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required
                className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" placeholder="vous@exemple.cm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
              <input type="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}
                className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" placeholder="+237 6XX XXX XXX" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe *</label>
              <input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required minLength={6}
                className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" placeholder="Minimum 6 caractères" />
            </div>
            <div className="flex gap-3 pt-1">
              <button type="button" onClick={()=>setStep(1)} className="flex-1 py-3 rounded-lg font-semibold border-2 text-gray-600 hover:bg-gray-50">
                Retour
              </button>
              <button type="submit" disabled={loading} className="flex-1 py-3 rounded-lg font-semibold text-white disabled:opacity-60" style={{ background: "#0E3A6E" }}>
                {loading ? "Inscription..." : "S'inscrire"}
              </button>
            </div>
          </form>
        )}

        <p className="text-center text-sm text-gray-500 mt-4">
          Déjà inscrit ? <Link href="/connexion" className="font-semibold" style={{ color: "#F5A623" }}>Se connecter</Link>
        </p>
      </motion.div>
    </div>
  );
}
