import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, Check, CheckCheck } from "lucide-react";
import { formatDate } from "../lib/utils.js";
import { useAuth, apiFetch } from "../hooks/use-auth.js";

const TYPE_COLOR: Record<string,string> = { info:"#0E3A6E", success:"#059669", warning:"#F5A623", error:"#dc2626" };

export function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    apiFetch("/notifications").then(r=>r.json()).then(d=>{setNotifications(Array.isArray(d)?d:[]); setLoading(false);}).catch(()=>setLoading(false));
  }, [user]);

  const markRead = async (id: number) => {
    await apiFetch(`/notifications/${id}/read`, { method:"PATCH" });
    setNotifications(notifications.map(n=>n.id===id?{...n,read:true}:n));
  };

  const markAllRead = async () => {
    await apiFetch("/notifications/read-all", { method:"PATCH" });
    setNotifications(notifications.map(n=>({...n,read:true})));
  };

  const unread = notifications.filter(n=>!n.read).length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1" style={{ color:"#0E3A6E" }}>Notifications</h1>
          <p className="text-gray-500">{unread} non lue{unread>1?"s":""}</p>
        </div>
        {unread>0 && (
          <button onClick={markAllRead} className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border hover:bg-gray-50">
            <CheckCheck className="w-4 h-4"/>Tout marquer lu
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse"/>)}</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16 text-gray-400"><Bell className="w-12 h-12 mx-auto mb-3 opacity-30"/><p>Aucune notification</p></div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n,i)=>(
            <motion.div key={n.id} initial={{opacity:0,x:-15}} animate={{opacity:1,x:0}} transition={{delay:i*0.03}}
              className={`bg-white rounded-xl p-4 shadow-sm flex items-start gap-3 ${!n.read?"border-l-4":""}`}
              style={!n.read?{borderColor: TYPE_COLOR[n.type]??"#0E3A6E"}:{}}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: `${TYPE_COLOR[n.type]??"#0E3A6E"}20` }}>
                <Bell className="w-4 h-4" style={{ color: TYPE_COLOR[n.type]??"#0E3A6E" }}/>
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!n.read?"font-semibold":""}`}>{n.title}</p>
                {n.message && <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>}
                <p className="text-xs text-gray-400 mt-1">{formatDate(n.createdAt)}</p>
              </div>
              {!n.read && (
                <button onClick={()=>markRead(n.id)} className="flex-shrink-0 p-1.5 rounded-lg hover:bg-gray-100" title="Marquer comme lu">
                  <Check className="w-4 h-4 text-gray-400"/>
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
