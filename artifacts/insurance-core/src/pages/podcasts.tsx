import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mic, Play, Pause, Clock } from "lucide-react";
import { formatDate, formatDuration } from "../lib/utils.js";

export function PodcastsPage() {
  const [podcasts, setPodcasts] = useState<any[]>([]);
  const [playing, setPlaying] = useState<number|null>(null);
  const [audio, setAudio] = useState<HTMLAudioElement|null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/podcasts").then(r=>r.json()).then(d=>{setPodcasts(Array.isArray(d)?d:[]); setLoading(false);}).catch(()=>setLoading(false));
    return () => { audio?.pause(); };
  }, []);

  const togglePlay = (p: any) => {
    if (playing === p.id) { audio?.pause(); setPlaying(null); setAudio(null); return; }
    audio?.pause();
    if (p.audioUrl) {
      const a = new Audio(p.audioUrl);
      a.play().catch(()=>{});
      a.onended = () => { setPlaying(null); setAudio(null); };
      setAudio(a);
    }
    setPlaying(p.id);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: "#0E3A6E" }}>Podcasts</h1>
        <p className="text-gray-500">Écoutez nos émissions sur l'assurance et la finance au Cameroun</p>
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i=><div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse"/>)}</div>
      ) : podcasts.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Mic className="w-12 h-12 mx-auto mb-3 opacity-30"/>
          <p>Aucun podcast disponible</p>
        </div>
      ) : (
        <div className="space-y-4">
          {podcasts.map((p,i) => (
            <motion.div key={p.id} initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} transition={{delay:i*0.05}}
              className="bg-white rounded-xl p-5 shadow-sm flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl flex-shrink-0 flex items-center justify-center" style={{ background: "#0E3A6E" }}>
                {p.coverUrl ? <img src={p.coverUrl} alt={p.title} className="w-full h-full object-cover rounded-xl"/> : <Mic className="w-7 h-7 text-white"/>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{p.title}</p>
                <p className="text-sm text-gray-400 truncate">{p.description}</p>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                  {p.category && <span>{p.category}</span>}
                  {p.durationSec && <span className="flex items-center gap-1"><Clock className="w-3 h-3"/>{formatDuration(p.durationSec)}</span>}
                  <span>{formatDate(p.publishedAt)}</span>
                </div>
              </div>
              <button onClick={()=>togglePlay(p)} className="w-12 h-12 rounded-full flex items-center justify-center text-white flex-shrink-0 hover:opacity-90 transition-opacity" style={{ background: playing===p.id?"#F5A623":"#0E3A6E" }}>
                {playing===p.id ? <Pause className="w-5 h-5"/> : <Play className="w-5 h-5 ml-0.5"/>}
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
