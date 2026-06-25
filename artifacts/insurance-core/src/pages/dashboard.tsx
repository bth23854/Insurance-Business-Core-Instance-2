import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useAuth, apiFetch } from "../hooks/use-auth.js";
import { formatDate } from "../lib/utils.js";
import { LayoutDashboard, FileText, Mic, Bell, Trash2, Users, Shield, User, CheckCircle, Clock, XCircle } from "lucide-react";

const ROLE_LABELS: Record<string,string> = { admin:"Administrateur", client:"Client", bloggueur:"Bloggueur", journaliste:"Journaliste", ecole:"École", compagnie:"Compagnie", professionnel:"Professionnel" };
const ROLE_COLOR: Record<string,string> = { admin:"#dc2626", client:"#0E3A6E", bloggueur:"#7c3aed", journaliste:"#0891b2", ecole:"#059669", compagnie:"#d97706", professionnel:"#374151" };

const STATUS_BADGE: Record<string, { bg: string; text: string; icon: any; label: string }> = {
  pending: { bg: "bg-amber-100", text: "text-amber-700", icon: Clock, label: "En attente" },
  active: { bg: "bg-green-100", text: "text-green-700", icon: CheckCircle, label: "Active" },
  cancelled: { bg: "bg-gray-100", text: "text-gray-500", icon: XCircle, label: "Annulée" },
  rejected: { bg: "bg-red-100", text: "text-red-600", icon: XCircle, label: "Rejetée" },
};

export function DashboardPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [myPosts, setMyPosts] = useState<any[]>([]);
  const [myPodcasts, setMyPodcasts] = useState<any[]>([]);
  const [mySubscriptions, setMySubscriptions] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [allSubs, setAllSubs] = useState<any[]>([]);
  const [tab, setTab] = useState("apercu");
  const [deleteConfirm, setDeleteConfirm] = useState<{type:string;id:number;label:string}|null>(null);

  useEffect(() => {
    if (!user) return;
    apiFetch("/notifications").then(r=>r.json()).then(d=>setNotifications(Array.isArray(d)?d:[])).catch(()=>{});
    apiFetch("/subscriptions").then(r=>r.json()).then(d=>setMySubscriptions(Array.isArray(d)?d:[])).catch(()=>{});
    if (["bloggueur","journaliste","admin"].includes(user.role)) {
      apiFetch("/blog/all").then(r=>r.json()).then(d=>setMyPosts(Array.isArray(d)?d.filter((p:any)=>p.authorId===user.id||user.role==="admin"):[])).catch(()=>{});
    }
    if (["ecole","admin"].includes(user.role)) {
      apiFetch("/podcasts").then(r=>r.json()).then(d=>setMyPodcasts(Array.isArray(d)?d:[])).catch(()=>{});
    }
    if (user.role === "admin") {
      apiFetch("/users").then(r=>r.json()).then(d=>setAllUsers(Array.isArray(d)?d:[])).catch(()=>{});
      apiFetch("/subscriptions/all").then(r=>r.json()).then(d=>setAllSubs(Array.isArray(d)?d:[])).catch(()=>{});
    }
    if (user.role === "compagnie") {
      apiFetch("/subscriptions/all").then(r=>r.json()).then(d=>setAllSubs(Array.isArray(d)?d:[])).catch(()=>{});
    }
  }, [user]);

  const markAllRead = async () => {
    await apiFetch("/notifications/read-all", { method:"PATCH" });
    setNotifications(notifications.map(n=>({...n, read:true})));
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    const { type, id } = deleteConfirm;
    await apiFetch(`/${type}/${id}`, { method:"DELETE" });
    if (type === "blog") setMyPosts(myPosts.filter(p=>p.id!==id));
    if (type === "podcasts") setMyPodcasts(myPodcasts.filter(p=>p.id!==id));
    if (type === "users") setAllUsers(allUsers.filter(u=>u.id!==id));
    setDeleteConfirm(null);
  };

  const updateSubStatus = async (id: number, status: string) => {
    await apiFetch(`/subscriptions/${id}/status`, { method:"PATCH", body: JSON.stringify({ status }) });
    setAllSubs(allSubs.map(s => s.id===id ? {...s, status} : s));
  };

  if (!user) return null;
  const unread = notifications.filter(n=>!n.read).length;
  const role = user.role ?? "client";

  const TABS = [
    { key:"apercu", label:"Aperçu", icon:LayoutDashboard },
    { key:"souscriptions", label:`Mes souscriptions (${mySubscriptions.length})`, icon:Shield },
    ...(["bloggueur","journaliste","admin"].includes(role) ? [{ key:"articles", label:"Articles", icon:FileText }] : []),
    ...(["ecole","admin"].includes(role) ? [{ key:"podcasts", label:"Podcasts", icon:Mic }] : []),
    { key:"notifications", label:`Notifs${unread>0?` (${unread})`:""}`, icon:Bell },
    ...(["admin","compagnie"].includes(role) ? [{ key:"gestion-subs", label:"Dossiers reçus", icon:Shield }] : []),
    ...(role==="admin" ? [{ key:"utilisateurs", label:"Utilisateurs", icon:Users }] : []),
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold text-white" style={{ background: ROLE_COLOR[role]??"#0E3A6E" }}>
              {ROLE_LABELS[role]??role}
            </span>
            {user.verified && <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">✓ Vérifié</span>}
          </div>
          <h1 className="text-2xl font-bold" style={{ color:"#0E3A6E" }}>Bonjour, {user.firstName ?? user.email.split("@")[0]} !</h1>
          <p className="text-gray-400 text-sm">{user.email}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/souscrire" className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background:"#F5A623" }}>Nouvelle souscription</Link>
          <Link href="/profil" className="px-4 py-2 rounded-lg text-sm font-medium border hover:bg-gray-50 flex items-center gap-1.5">
            <User className="w-4 h-4" /> Profil
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0.5 mb-6 border-b overflow-x-auto">
        {TABS.map(t => {
          const Icon = t.icon;
          return (
            <button key={t.key} onClick={()=>setTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${tab===t.key?"border-blue-900 text-blue-900":"-mb-px border-transparent text-gray-500 hover:text-gray-700"}`}>
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* APERCU */}
      {tab==="apercu" && (
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label:"Souscriptions", value:mySubscriptions.length, color:"#0E3A6E", sub:`${mySubscriptions.filter(s=>s.status==="active").length} active(s)` },
              { label:"Notifications", value:unread, color:"#F5A623", sub:"non lues" },
              { label:"Articles", value:myPosts.length, color:"#7c3aed", sub:"publiés" },
              { label:"Podcasts", value:myPodcasts.length, color:"#059669", sub:"disponibles" },
            ].map((card,i)=>(
              <motion.div key={i} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.08}} className="bg-white rounded-xl p-4 shadow-sm">
                <p className="text-3xl font-bold" style={{ color:card.color }}>{card.value}</p>
                <p className="text-sm font-medium text-gray-700 mt-0.5">{card.label}</p>
                <p className="text-xs text-gray-400">{card.sub}</p>
              </motion.div>
            ))}
          </div>
          {/* Recent subs */}
          {mySubscriptions.length > 0 && (
            <div className="bg-white rounded-xl p-5 shadow-sm mb-5">
              <h3 className="font-semibold mb-3" style={{ color:"#0E3A6E" }}>Dernières souscriptions</h3>
              <div className="space-y-2">
                {mySubscriptions.slice(0,3).map(s=>{
                  const st = STATUS_BADGE[s.status]??STATUS_BADGE.pending;
                  const StatusIcon = st.icon;
                  return (
                    <div key={s.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-gray-300"/>
                        <div>
                          <p className="text-sm font-medium">N° IC-{String(s.id).padStart(6,"0")}</p>
                          <p className="text-xs text-gray-400">{formatDate(s.createdAt)}</p>
                        </div>
                      </div>
                      <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${st.bg} ${st.text}`}>
                        <StatusIcon className="w-3 h-3"/>{st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold mb-3" style={{ color:"#0E3A6E" }}>Activité récente</h3>
            {notifications.slice(0,4).length===0
              ? <p className="text-gray-400 text-sm">Aucune activité récente</p>
              : notifications.slice(0,4).map(n=>(
                <div key={n.id} className={`flex items-start gap-3 py-2 border-b last:border-0 ${!n.read?"font-medium":""}`}>
                  <Bell className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color:n.read?"#9ca3af":"#F5A623" }}/>
                  <div><p className="text-sm">{n.title}</p><p className="text-xs text-gray-400">{formatDate(n.createdAt)}</p></div>
                </div>
              ))
            }
          </div>
        </div>
      )}

      {/* MES SOUSCRIPTIONS */}
      {tab==="souscriptions" && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-semibold" style={{ color:"#0E3A6E" }}>Mes souscriptions ({mySubscriptions.length})</h3>
            <Link href="/souscrire" className="text-sm font-medium px-3 py-1.5 rounded-lg text-white" style={{ background:"#F5A623" }}>+ Nouvelle</Link>
          </div>
          {mySubscriptions.length===0
            ? <div className="p-8 text-center text-gray-400">
                <Shield className="w-10 h-10 mx-auto mb-2 opacity-20"/>
                <p className="text-sm mb-3">Aucune souscription</p>
                <Link href="/souscrire" className="text-sm font-medium px-4 py-2 rounded-lg text-white inline-block" style={{ background:"#0E3A6E" }}>Souscrire une assurance</Link>
              </div>
            : <div className="divide-y">
                {mySubscriptions.map(s=>{
                  const st = STATUS_BADGE[s.status]??STATUS_BADGE.pending;
                  const StatusIcon = st.icon;
                  return (
                    <div key={s.id} className="p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background:"#e0eaf5" }}>
                          <Shield className="w-4 h-4" style={{ color:"#0E3A6E" }}/>
                        </div>
                        <div>
                          <p className="font-medium text-sm">N° IC-{String(s.id).padStart(6,"0")}</p>
                          <p className="text-xs text-gray-400">{formatDate(s.createdAt)}</p>
                          {s.monthlyPremium && <p className="text-xs font-semibold" style={{ color:"#0E3A6E" }}>{Number(s.monthlyPremium).toLocaleString("fr-CM")} FCFA/mois</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${st.bg} ${st.text}`}>
                          <StatusIcon className="w-3 h-3"/>{st.label}
                        </span>
                        {s.status==="pending" && (
                          <button onClick={async()=>{ await apiFetch(`/subscriptions/${s.id}/cancel`,{method:"PATCH"}); setMySubscriptions(mySubscriptions.map(x=>x.id===s.id?{...x,status:"cancelled"}:x)); }}
                            className="text-xs px-2 py-1 rounded border text-gray-500 hover:bg-gray-50">Annuler</button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
          }
        </div>
      )}

      {/* ARTICLES */}
      {tab==="articles" && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b"><h3 className="font-semibold" style={{ color:"#0E3A6E" }}>Articles ({myPosts.length})</h3></div>
          {myPosts.length===0 ? <p className="p-6 text-gray-400 text-sm">Aucun article</p>
            : <div className="divide-y">{myPosts.map(p=>(
                <div key={p.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium text-sm">{p.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-xs px-1.5 py-0.5 rounded ${p.published?"bg-green-100 text-green-700":"bg-gray-100 text-gray-500"}`}>{p.published?"Publié":"Brouillon"}</span>
                      <span className="text-xs text-gray-400">{formatDate(p.createdAt)}</span>
                    </div>
                  </div>
                  <button onClick={()=>setDeleteConfirm({type:"blog",id:p.id,label:p.title})} className="p-2 rounded hover:bg-red-50 text-red-400"><Trash2 className="w-4 h-4"/></button>
                </div>
              ))}</div>
          }
        </div>
      )}

      {/* PODCASTS */}
      {tab==="podcasts" && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b"><h3 className="font-semibold" style={{ color:"#0E3A6E" }}>Podcasts ({myPodcasts.length})</h3></div>
          {myPodcasts.length===0 ? <p className="p-6 text-gray-400 text-sm">Aucun podcast</p>
            : <div className="divide-y">{myPodcasts.map(p=>(
                <div key={p.id} className="flex items-center justify-between p-4">
                  <div><p className="font-medium text-sm">{p.title}</p><p className="text-xs text-gray-400">{p.category} • {formatDate(p.publishedAt)}</p></div>
                  <button onClick={()=>setDeleteConfirm({type:"podcasts",id:p.id,label:p.title})} className="p-2 rounded hover:bg-red-50 text-red-400"><Trash2 className="w-4 h-4"/></button>
                </div>
              ))}</div>
          }
        </div>
      )}

      {/* NOTIFICATIONS */}
      {tab==="notifications" && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-semibold" style={{ color:"#0E3A6E" }}>Notifications ({unread} non lues)</h3>
            {unread>0 && <button onClick={markAllRead} className="text-sm font-medium" style={{ color:"#F5A623" }}>Tout marquer lu</button>}
          </div>
          {notifications.length===0
            ? <p className="p-6 text-gray-400 text-sm">Aucune notification</p>
            : <div className="divide-y">{notifications.map(n=>(
                <div key={n.id} className={`p-4 flex items-start gap-3 ${!n.read?"bg-blue-50":""}`}>
                  <Bell className="w-4 h-4 mt-0.5" style={{ color:n.read?"#9ca3af":"#0E3A6E" }}/>
                  <div className="flex-1">
                    <p className={`text-sm ${!n.read?"font-semibold":""}`}>{n.title}</p>
                    {n.message && <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>}
                    <p className="text-xs text-gray-400 mt-1">{formatDate(n.createdAt)}</p>
                  </div>
                  {!n.read && (
                    <button onClick={async()=>{ await apiFetch(`/notifications/${n.id}/read`,{method:"PATCH"}); setNotifications(notifications.map(x=>x.id===n.id?{...x,read:true}:x)); }}
                      className="text-xs px-2 py-1 rounded text-white" style={{ background:"#0E3A6E" }}>Lu</button>
                  )}
                </div>
              ))}</div>
          }
        </div>
      )}

      {/* GESTION DOSSIERS (admin/compagnie) */}
      {tab==="gestion-subs" && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b"><h3 className="font-semibold" style={{ color:"#0E3A6E" }}>Dossiers reçus ({allSubs.length})</h3></div>
          {allSubs.length===0 ? <p className="p-6 text-gray-400 text-sm">Aucun dossier</p>
            : <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                    <tr>{["N° Dossier","Souscripteur","Téléphone","Prime/mois","Statut","Actions"].map(h=><th key={h} className="px-4 py-3 text-left whitespace-nowrap">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y">
                    {allSubs.map(s=>{
                      const st = STATUS_BADGE[s.status]??STATUS_BADGE.pending;
                      const StatusIcon = st.icon;
                      return (
                        <tr key={s.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-mono font-medium text-xs">IC-{String(s.id).padStart(6,"0")}</td>
                          <td className="px-4 py-3">{s.firstName} {s.lastName}</td>
                          <td className="px-4 py-3 text-gray-500">{s.phone ?? "—"}</td>
                          <td className="px-4 py-3 font-medium">{s.monthlyPremium ? `${Number(s.monthlyPremium).toLocaleString("fr-CM")} FCFA` : "—"}</td>
                          <td className="px-4 py-3">
                            <span className={`flex items-center gap-1 w-fit text-xs px-2 py-0.5 rounded-full font-medium ${st.bg} ${st.text}`}>
                              <StatusIcon className="w-3 h-3"/>{st.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {s.status==="pending" && (
                              <div className="flex gap-1">
                                <button onClick={()=>updateSubStatus(s.id,"active")} className="text-xs px-2 py-1 rounded bg-green-100 text-green-700 hover:bg-green-200">Accepter</button>
                                <button onClick={()=>updateSubStatus(s.id,"rejected")} className="text-xs px-2 py-1 rounded bg-red-100 text-red-600 hover:bg-red-200">Rejeter</button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
          }
        </div>
      )}

      {/* UTILISATEURS (admin) */}
      {tab==="utilisateurs" && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b"><h3 className="font-semibold" style={{ color:"#0E3A6E" }}>Utilisateurs ({allUsers.length})</h3></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>{["Nom","Email","Rôle","Vérifié","Actions"].map(h=><th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y">
                {allUsers.map(u=>(
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{u.firstName} {u.lastName}</td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded text-xs font-medium text-white" style={{ background:ROLE_COLOR[u.role]??"#374151" }}>{ROLE_LABELS[u.role]??u.role}</span></td>
                    <td className="px-4 py-3 text-center">{u.verified?"✓":"—"}</td>
                    <td className="px-4 py-3">
                      {u.id!==user.id && <button onClick={()=>setDeleteConfirm({type:"users",id:u.id,label:u.email})} className="p-1 rounded hover:bg-red-50 text-red-400"><Trash2 className="w-4 h-4"/></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div initial={{scale:0.9,opacity:0}} animate={{scale:1,opacity:1}} className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="font-bold text-lg mb-2">Confirmer la suppression</h3>
            <p className="text-gray-600 text-sm mb-5">Voulez-vous supprimer <strong>"{deleteConfirm.label}"</strong> ? Cette action est irréversible.</p>
            <div className="flex gap-3">
              <button onClick={()=>setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-lg border font-medium hover:bg-gray-50">Annuler</button>
              <button onClick={confirmDelete} className="flex-1 py-2.5 rounded-lg font-medium text-white bg-red-600 hover:bg-red-700">Supprimer</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
