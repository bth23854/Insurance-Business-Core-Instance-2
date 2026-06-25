import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, ChevronRight, ChevronLeft, Check, User, FileText, CreditCard, Download, AlertCircle } from "lucide-react";
import { useAuth, apiFetch } from "../hooks/use-auth.js";

const STEPS = [
  { id: 1, label: "Produit", icon: Shield },
  { id: 2, label: "Informations", icon: User },
  { id: 3, label: "Documents", icon: FileText },
  { id: 4, label: "Confirmation", icon: Check },
];

function generatePdf(sub: any, product: any) {
  const content = `
INSURANCECORE CAMEROUN
======================
ATTESTATION DE SOUSCRIPTION

N° : IC-${String(sub.id).padStart(6,"0")}
Date : ${new Date().toLocaleDateString("fr-CM")}

PRODUIT
-------
Nom        : ${product?.name ?? "—"}
Type       : ${product?.type ?? "—"}
Prime/mois : ${sub.monthlyPremium ? Number(sub.monthlyPremium).toLocaleString("fr-CM") + " FCFA" : "—"}

SOUSCRIPTEUR
------------
Nom complet  : ${sub.firstName ?? ""} ${sub.lastName ?? ""}
Téléphone    : ${sub.phone ?? "—"}
Adresse      : ${sub.address ?? "—"}, ${sub.city ?? ""}
N° CNI/Pass  : ${sub.idNumber ?? "—"}

STATUT : EN ATTENTE DE VALIDATION

Ce document confirme la réception de votre dossier de souscription.
Un conseiller InsuranceCore vous contactera sous 48h ouvrables.

InsuranceCore Cameroun — contact@insurancecore.cm
  `.trim();
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `souscription-IC-${sub.id}.txt`;
  a.click(); URL.revokeObjectURL(url);
}

export function SubscribePage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const preselectedId = params.get("product");

  const [step, setStep] = useState(preselectedId ? 2 : 1);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [form, setForm] = useState({ firstName: user?.firstName ?? "", lastName: user?.lastName ?? "", phone: user?.phone ?? "", address: "", city: "", idNumber: "", notes: "" });
  const [docConfirm, setDocConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/insurance").then(r=>r.json()).then(d => {
      const arr = Array.isArray(d) ? d : [];
      setProducts(arr);
      if (preselectedId) {
        const found = arr.find((p:any) => String(p.id) === preselectedId);
        if (found) { setSelectedProduct(found); setStep(2); }
      }
    }).catch(()=>{});
  }, [preselectedId]);

  useEffect(() => {
    if (user) setForm(f => ({ ...f, firstName: f.firstName || user.firstName || "", lastName: f.lastName || user.lastName || "", phone: f.phone || user.phone || "" }));
  }, [user]);

  const submit = async () => {
    if (!user) { navigate("/connexion"); return; }
    setSubmitting(true); setError("");
    try {
      const res = await apiFetch("/subscriptions", {
        method: "POST",
        body: JSON.stringify({ productId: selectedProduct.id, ...form }),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
      const data = await res.json();
      setSubmission(data);
      setStep(4);
    } catch (err: any) { setError(err.message); }
    finally { setSubmitting(false); }
  };

  const canProceed = () => {
    if (step === 1) return !!selectedProduct;
    if (step === 2) return !!(form.firstName && form.lastName && form.phone && form.city);
    if (step === 3) return docConfirm;
    return false;
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Step indicator */}
      <div className="flex items-center justify-between mb-10">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const active = step === s.id;
          const done = step > s.id;
          return (
            <div key={s.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${done ? "text-white" : active ? "text-white ring-4 ring-blue-200" : "bg-gray-100 text-gray-400"}`}
                  style={done || active ? { background: "#0E3A6E" } : {}}>
                  {done ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                </div>
                <p className={`text-xs mt-1 font-medium ${active ? "text-blue-900" : done ? "text-gray-500" : "text-gray-300"}`}>{s.label}</p>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 mb-4 transition-colors ${done ? "" : "bg-gray-200"}`} style={done ? { background: "#0E3A6E" } : {}} />
              )}
            </div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* Step 1 — Choisir le produit */}
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <h2 className="text-2xl font-bold mb-2" style={{ color: "#0E3A6E" }}>Choisissez votre produit</h2>
            <p className="text-gray-500 mb-6">Sélectionnez le produit d'assurance qui correspond à vos besoins.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {products.map(p => (
                <button key={p.id} onClick={() => setSelectedProduct(p)}
                  className={`text-left p-4 rounded-xl border-2 transition-all hover:shadow-md ${selectedProduct?.id === p.id ? "border-blue-900 bg-blue-50" : "border-gray-200 bg-white"}`}>
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "#e0eaf5" }}>
                      <Shield className="w-5 h-5" style={{ color: "#0E3A6E" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900">{p.name}</p>
                      {p.type && <span className="text-xs px-1.5 py-0.5 rounded mt-0.5 inline-block" style={{ background: "#e0eaf5", color: "#0E3A6E" }}>{p.type}</span>}
                      {p.priceMonthly && (
                        <p className="font-bold mt-2" style={{ color: "#0E3A6E" }}>
                          {Number(p.priceMonthly).toLocaleString("fr-CM")} <span className="text-xs font-normal text-gray-400">FCFA/mois</span>
                        </p>
                      )}
                    </div>
                    {selectedProduct?.id === p.id && (
                      <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "#0E3A6E" }}>
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                  {p.description && <p className="text-xs text-gray-400 mt-2 line-clamp-2">{p.description}</p>}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Step 2 — Informations personnelles */}
        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <div className="bg-blue-50 rounded-xl p-4 mb-6 flex items-center gap-3">
              <Shield className="w-8 h-8 flex-shrink-0" style={{ color: "#0E3A6E" }} />
              <div>
                <p className="font-semibold">{selectedProduct?.name}</p>
                {selectedProduct?.priceMonthly && (
                  <p className="text-sm text-gray-500">{Number(selectedProduct.priceMonthly).toLocaleString("fr-CM")} FCFA/mois</p>
                )}
              </div>
            </div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: "#0E3A6E" }}>Vos informations</h2>
            <p className="text-gray-500 mb-6">Ces informations seront transmises à la compagnie d'assurance.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
                <input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} placeholder="Jean"
                  className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
                <input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} placeholder="Dupont"
                  className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone *</label>
                <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+237 6XX XXX XXX"
                  className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ville *</label>
                <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="Yaoundé"
                  className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Quartier, rue..."
                  className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">N° CNI / Passeport</label>
                <input value={form.idNumber} onChange={e => setForm({ ...form, idNumber: e.target.value })} placeholder="Ex: 123456789"
                  className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes / Besoins spécifiques</label>
                <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Précisez vos besoins particuliers..."
                  className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 resize-none" />
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 3 — Documents & validation */}
        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <h2 className="text-2xl font-bold mb-2" style={{ color: "#0E3A6E" }}>Documents requis</h2>
            <p className="text-gray-500 mb-6">Veuillez préparer les documents suivants. Vous pourrez les uploader depuis votre espace personnel.</p>
            <div className="space-y-3 mb-6">
              {[
                { icon: "🪪", label: "Pièce d'identité nationale (CNI ou Passeport)", required: true },
                { icon: "📸", label: "Photo d'identité récente", required: true },
                { icon: "🏠", label: "Justificatif de domicile (facture, bail)", required: false },
                { icon: "💼", label: "Justificatif de revenus (bulletin de salaire, extrait de compte)", required: false },
                ...(selectedProduct?.type === "Auto" ? [{ icon: "🚗", label: "Carte grise du véhicule", required: true }] : []),
                ...(selectedProduct?.type === "Santé" ? [{ icon: "🏥", label: "Dossier médical (si existant)", required: false }] : []),
              ].map((doc, i) => (
                <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border ${doc.required ? "border-blue-200 bg-blue-50" : "border-gray-200 bg-white"}`}>
                  <span className="text-2xl">{doc.icon}</span>
                  <div>
                    <p className="font-medium text-sm">{doc.label}</p>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${doc.required ? "text-blue-700 bg-blue-100" : "text-gray-500 bg-gray-100"}`}>
                      {doc.required ? "Obligatoire" : "Facultatif"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-amber-800">
                <strong>Note :</strong> L'upload des documents se fait depuis votre <a href="/documents" className="underline font-medium">espace documents</a>. Cochez la case ci-dessous pour confirmer que vous avez pris connaissance des documents nécessaires et que vous vous engagez à les fournir.
              </p>
            </div>
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input type="checkbox" checked={docConfirm} onChange={e => setDocConfirm(e.target.checked)}
                className="mt-1 w-4 h-4 rounded accent-blue-900" />
              <p className="text-sm text-gray-700">
                Je confirme avoir pris connaissance des documents requis et je m'engage à les fournir dans les 72h suivant ma souscription. J'ai lu et j'accepte les <span className="underline" style={{ color: "#0E3A6E" }}>conditions générales</span> d'InsuranceCore Cameroun.
              </p>
            </label>
            {error && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 flex items-center gap-2 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
              </div>
            )}
          </motion.div>
        )}

        {/* Step 4 — Confirmation */}
        {step === 4 && submission && (
          <motion.div key="step4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "#e0eaf5" }}>
              <Check className="w-10 h-10" style={{ color: "#0E3A6E" }} />
            </div>
            <h2 className="text-3xl font-bold mb-2" style={{ color: "#0E3A6E" }}>Souscription reçue !</h2>
            <p className="text-gray-500 mb-6">
              Votre dossier a été transmis avec succès. Un conseiller InsuranceCore vous contactera dans les <strong>48h ouvrables</strong>.
            </p>
            <div className="bg-white rounded-2xl p-5 shadow-sm text-left mb-6 max-w-sm mx-auto">
              <p className="text-xs text-gray-400 uppercase font-semibold mb-3">Récapitulatif</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">N° dossier</span><span className="font-mono font-bold">IC-{String(submission.id).padStart(6,"0")}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Produit</span><span className="font-medium">{selectedProduct?.name}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Prime mensuelle</span><span className="font-bold" style={{ color: "#0E3A6E" }}>{submission.monthlyPremium ? `${Number(submission.monthlyPremium).toLocaleString("fr-CM")} FCFA` : "—"}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Souscripteur</span><span>{submission.firstName} {submission.lastName}</span></div>
                <div className="flex justify-between items-center"><span className="text-gray-500">Statut</span><span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700">En attente</span></div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button onClick={() => generatePdf(submission, selectedProduct)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white" style={{ background: "#0E3A6E" }}>
                <Download className="w-4 h-4" /> Télécharger l'attestation
              </button>
              <a href="/tableau-de-bord" className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold border hover:bg-gray-50">
                Mon tableau de bord
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation buttons */}
      {step < 4 && (
        <div className="flex items-center justify-between mt-8 pt-6 border-t">
          <button onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border font-medium text-gray-600 disabled:opacity-30 hover:bg-gray-50">
            <ChevronLeft className="w-4 h-4" /> Précédent
          </button>
          <div className="flex gap-1">
            {[1,2,3].map(n => (
              <div key={n} className="w-2 h-2 rounded-full transition-all" style={{ background: step >= n ? "#0E3A6E" : "#e2e8f0" }} />
            ))}
          </div>
          {step < 3 ? (
            <button onClick={() => setStep(s => s + 1)} disabled={!canProceed()}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-white disabled:opacity-40 hover:opacity-90"
              style={{ background: "#0E3A6E" }}>
              Suivant <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={submit} disabled={!canProceed() || submitting}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-semibold text-white disabled:opacity-40"
              style={{ background: "#F5A623" }}>
              {submitting ? "Envoi..." : "Soumettre ma souscription"}
              {!submitting && <Check className="w-4 h-4" />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
