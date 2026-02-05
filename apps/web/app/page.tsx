"use client";

import { useState } from "react";
import { 
  measurePingAndJitter, 
  measureDownloadSpeed, 
  measureUploadSpeed, 
  type SpeedMeasurement,
  calculateGamingScore
} from "@speedtest-gaming/core";
import { motion } from "framer-motion";


// Add global type for window
declare global {
  interface Window {
    electronAPI?: {
      getLocalIP: () => Promise<string | null>;
      scanNetwork: () => Promise<unknown[]>;
    };
  }
}

export default function Home() {
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");
  const [phase, setPhase] = useState<"Ping/Jitter" | "Download" | "Upload" | "Scanning Network..." | "">("");
  const [downloadSpeed, setDownloadSpeed] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState(0);
  const [ping, setPing] = useState(0);
  const [jitter, setJitter] = useState(0);
  const [progress, setProgress] = useState(0);
  const [networkInfo, setNetworkInfo] = useState<{ ip: string; devices: number } | null>(null);
  const [gamingScore, setGamingScore] = useState<string>("");

  const runTest = async () => {
    if (status === "running") return;
    setStatus("running");
    setPhase("Ping/Jitter");
    setProgress(0);
    setDownloadSpeed(0);
    setUploadSpeed(0);
    setJitter(0);
    setGamingScore("");
    setNetworkInfo(null);

    // Ping & Jitter Test
    const pingRes = await measurePingAndJitter();
    setPing(Math.round(pingRes.avgPing));
    setJitter(Math.round(pingRes.jitter));
    
    // Download Test
    setPhase("Download");
    const dlSpeed = await measureDownloadSpeed((data: SpeedMeasurement) => {
      setDownloadSpeed(data.speedMbps);
      setProgress(data.progress * 100);
    });
    setDownloadSpeed(dlSpeed);
    setProgress(0);

    // Upload Test
    setPhase("Upload");
    const ulSpeed = await measureUploadSpeed((data: SpeedMeasurement) => {
      setUploadSpeed(data.speedMbps);
      setProgress(data.progress * 100);
    });
    setUploadSpeed(ulSpeed);
    
    // Calculate Score
    setGamingScore(calculateGamingScore(pingRes.avgPing, pingRes.jitter, dlSpeed));

    // Network Scan (Desktop Only)
    if (typeof window !== 'undefined' && window.electronAPI) {
      setPhase("Scanning Network...");
      try {
        const ip = await window.electronAPI.getLocalIP();
        const devices = await window.electronAPI.scanNetwork();
        setNetworkInfo({ ip: ip || 'Unknown', devices: devices.length });
      } catch (e) {
        console.error("Scan failed", e);
      }
    }

    setPhase("");
    setStatus("done");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gaming-dark text-white relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gaming-panel to-gaming-dark opacity-50 z-0 pointer-events-none" />
      
      <div className="z-10 w-full max-w-4xl flex flex-col items-center gap-8">
        <header className="text-center space-y-2">
          <h1 className="text-5xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-gaming-neon to-gaming-cyber filter drop-shadow-[0_0_10px_rgba(0,255,65,0.5)]">
            SPEEDTEST GAMING
          </h1>
          <p className="text-gray-400 uppercase tracking-widest text-sm">Create by @vudovn/ag-kit</p>
        </header>

         {/* Gaming Score Banner */}
         {gamingScore && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-gaming-neon/10 border border-gaming-neon p-4 rounded-lg text-center"
          >
            <h2 className="text-2xl font-bold text-gaming-neon tracking-widest">{gamingScore}</h2>
          </motion.div>
        )}

        {/* Dashboards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
          <StatCard label="PING" value={ping} unit="ms" color="text-gaming-cyber" />
          <StatCard label="JITTER" value={jitter} unit="ms" color="text-yellow-400" />
          <StatCard label="DOWNLOAD" value={downloadSpeed.toFixed(2)} unit="Mbps" color="text-gaming-neon" active={phase === 'Download'} />
          <StatCard label="UPLOAD" value={uploadSpeed.toFixed(2)} unit="Mbps" color="text-purple-500" active={phase === 'Upload'} />
        </div>

        {/* Main Action */}
        <div className="relative group">
           <div className={`absolute -inset-1 bg-gradient-to-r from-gaming-neon to-gaming-cyber rounded-full blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200 ${status === 'running' ? 'animate-spin opacity-100' : ''}`}></div>
           <button 
             onClick={runTest}
             disabled={status === "running"}
             className="relative w-48 h-48 rounded-full bg-gaming-panel border-4 border-gaming-panel flex items-center justify-center hover:scale-105 active:scale-95 transition-all outline-none"
           >
             <div className="text-center">
               <span className={`text-2xl font-bold ${status === 'running' ? 'animate-pulse text-gaming-neon' : 'text-white'}`}>
                 {status === 'running' ? phase : "START"}
               </span>
               {status === 'running' && (
                 <div className="text-xs text-gray-500 mt-2">{progress.toFixed(0)}%</div>
               )}
             </div>
           </button>
        </div>
      
        {/* Network Info Panel */}
        <div className="w-full bg-gaming-panel/50 p-6 rounded-xl border border-white/5 backdrop-blur-sm transition-all">
           <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
             <span className={`w-2 h-2 rounded-full ${networkInfo ? 'bg-gaming-neon' : 'bg-gray-500'}`}></span>
             Network Status
           </h3>
           <div className="bg-black/40 rounded p-4 font-mono text-sm text-gray-400">
             {networkInfo ? (
               <div className="space-y-2 animate-pulse">
                 <p className="text-gaming-cyber">✔ Local IP: {networkInfo.ip}</p>
                 <p className="text-gaming-neon">✔ Devices Found: {networkInfo.devices}</p>
                 <p className="text-xs text-gray-600 mt-2">Router scan complete.</p>
               </div>
             ) : (
               <p>
                 Connection Type: Wired/WiFi (Detected via Client)
                 <br/>
                 <span className="text-yellow-500 text-xs mt-2 block">
                   {typeof window !== 'undefined' && window.electronAPI 
                     ? "Ready to scan..." 
                     : "Desktop features (Router Scan) unavailable in Browser mode."}
                 </span>
               </p>
             )}
           </div>
        </div>

      </div>
    </main>
  );
}

function StatCard({ label, value, unit, color, active = false }: { label: string, value: string | number, unit: string, color: string, active?: boolean }) {
  return (
    <div className={`bg-gaming-panel p-6 rounded-2xl border ${active ? 'border-gaming-neon' : 'border-white/5'} flex flex-col items-center justify-center min-h-[150px] transition-all`}>
      <span className="text-gray-500 text-xs font-bold tracking-widest mb-2">{label}</span>
      <div className={`text-4xl font-black ${color} drop-shadow-lg`}>
        {value}
      </div>
      <span className="text-gray-400 text-sm mt-1">{unit}</span>
    </div>
  );
}
