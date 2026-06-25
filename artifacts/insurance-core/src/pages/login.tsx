import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Shield, Mail, Lock, AlertCircle } from "lucide-react";
import { useAuth } from "../hooks/use-auth.js";

export function LoginPage() {
  const { login } = useAuth();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    try { await login(email, password); navigate("/tableau-de-bord"); }
    catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: "linear-gradient(135deg, #0E3A6E 0%, #1a5296 100%)" }}>
      <motion.div initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4" style={{ background: "#0E3A6E" }}>
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: "#0E3A6E" }}>Connexion</h1>
          <p className="text-gray-500 text-sm mt-1">Bienvenue sur InsuranceCore Cameroun</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 flex items-center gap-2 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required
                className="w-full pl-9 pr-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" placeholder="vous@exemple.cm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required
                className="w-full pl-9 pr-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" placeholder="••••••••" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-lg font-semibold text-white transition-all hover:opacity-90 disabled:opacity-60" style={{ background: "#0E3A6E" }}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Pas encore de compte ?{" "}
            <Link href="/inscription" className="font-semibold" style={{ color: "#F5A623" }}>S'inscrire</Link>
          </p>
        </div>

        <div className="mt-6 pt-6 border-t">
          <p className="text-xs text-gray-400 text-center mb-3">Comptes de démonstration (mot de passe : demo1234)</p>
          <div className="grid grid-cols-2 gap-2">
            {[["admin@insurancecore.cm","Admin"],["client@demo.cm","Client"]].map(([em,lb])=>(
              <button key={em} onClick={()=>{setEmail(em);setPassword("demo1234");}} className="text-xs px-2 py-1.5 rounded border hover:bg-gray-50 text-left">
                <span className="font-medium block">{lb}</span>
                <span className="text-gray-400">{em}</span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
