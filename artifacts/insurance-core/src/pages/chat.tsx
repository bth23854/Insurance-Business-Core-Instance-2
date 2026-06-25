import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Send, MessageCircle } from "lucide-react";
import { formatDate } from "../lib/utils.js";
import { useAuth, apiFetch } from "../hooks/use-auth.js";

export function ChatPage() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<any[]>([]);
  const [activeRoom, setActiveRoom] = useState<number|null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiFetch("/chat/rooms").then(r=>r.json()).then(d=>{
      const arr = Array.isArray(d)?d:[];
      setRooms(arr);
      if (arr.length>0) setActiveRoom(arr[0].id);
    }).catch(()=>{});
  }, []);

  useEffect(() => {
    if (!activeRoom) return;
    const fetchMsgs = () => apiFetch(`/chat/rooms/${activeRoom}/messages`).then(r=>r.json()).then(d=>{ if(Array.isArray(d)) setMessages(d); }).catch(()=>{});
    fetchMsgs();
    const id = setInterval(fetchMsgs, 3000);
    return () => clearInterval(id);
  }, [activeRoom]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault(); if (!content.trim()||!activeRoom) return;
    setSending(true);
    try {
      const res = await apiFetch(`/chat/rooms/${activeRoom}/messages`, { method:"POST", body:JSON.stringify({ content }) });
      if (res.ok) { const msg = await res.json(); setMessages(m=>[...m,msg]); setContent(""); }
    } catch {}
    setSending(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 h-[calc(100vh-8rem)] flex gap-4">
      {/* Sidebar rooms */}
      <div className="w-56 flex-shrink-0 bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-3 border-b" style={{ background:"#0E3A6E" }}>
          <p className="text-white font-semibold text-sm flex items-center gap-2"><MessageCircle className="w-4 h-4"/>Salons</p>
        </div>
        <div className="overflow-y-auto">
          {rooms.map(r=>(
            <button key={r.id} onClick={()=>{setActiveRoom(r.id);setMessages([]);}}
              className={`w-full text-left px-3 py-2.5 text-sm transition-colors ${activeRoom===r.id?"text-blue-900 font-semibold":"text-gray-600 hover:bg-gray-50"}`}
              style={activeRoom===r.id?{background:"#e0eaf5"}:{}}>
              # {r.name}
              {r.description && <p className="text-xs text-gray-400 truncate">{r.description}</p>}
            </button>
          ))}
          {rooms.length===0 && <p className="p-3 text-xs text-gray-400">Aucun salon disponible</p>}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 bg-white rounded-xl shadow-sm flex flex-col overflow-hidden">
        {activeRoom ? (
          <>
            <div className="px-4 py-3 border-b" style={{ background:"#f8fafc" }}>
              <p className="font-semibold text-sm" style={{ color:"#0E3A6E" }}>
                # {rooms.find(r=>r.id===activeRoom)?.name}
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg,i)=>{
                const isMine = msg.senderId===user?.id;
                return (
                  <motion.div key={msg.id??i} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}}
                    className={`flex ${isMine?"justify-end":"justify-start"}`}>
                    <div className={`max-w-[70%] px-3 py-2 rounded-2xl text-sm ${isMine?"text-white rounded-br-none":"bg-gray-100 text-gray-800 rounded-bl-none"}`}
                      style={isMine?{background:"#0E3A6E"}:{}}>
                      <p>{msg.content}</p>
                      <p className={`text-xs mt-1 ${isMine?"text-white/60":"text-gray-400"}`}>{new Date(msg.createdAt).toLocaleTimeString("fr-CM",{hour:"2-digit",minute:"2-digit"})}</p>
                    </div>
                  </motion.div>
                );
              })}
              {messages.length===0 && <p className="text-center text-gray-400 text-sm py-8">Aucun message. Commencez la conversation !</p>}
              <div ref={bottomRef}/>
            </div>
            <form onSubmit={send} className="p-3 border-t flex gap-2">
              <input value={content} onChange={e=>setContent(e.target.value)} placeholder="Votre message..." className="flex-1 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-900" />
              <button type="submit" disabled={sending||!content.trim()} className="px-4 py-2 rounded-lg text-white disabled:opacity-50" style={{ background:"#0E3A6E" }}>
                <Send className="w-4 h-4"/>
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center"><MessageCircle className="w-10 h-10 mx-auto mb-2 opacity-30"/><p className="text-sm">Sélectionnez un salon</p></div>
          </div>
        )}
      </div>
    </div>
  );
}
