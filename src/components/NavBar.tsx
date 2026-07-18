import React from "react";
import { Zap, Video, Upload, BarChart2, Info, Cpu, Flame, Brain, FileText } from "lucide-react";

interface NavBarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  backendLive: boolean | null;
  checkingBackend: boolean;
  retryBackend: () => void;
}

export default function NavBar({
  currentTab,
  setTab,
  backendLive,
  checkingBackend,
  retryBackend
}: NavBarProps) {
  const tabs = [
    { id: "home", label: "Home", icon: Video },
    { id: "upload", label: "Upload Match", icon: Upload },
    { id: "heatmaps", label: "Heatmaps", icon: Flame },
    { id: "ai-insights", label: "AI Tactical Insights", icon: Brain },
    { id: "analytics", label: "Tactical Analytics", icon: BarChart2 },
    { id: "match-intelligence", label: "Match Intelligence", icon: FileText },
    { id: "about", label: "About Platform", icon: Info },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-black/60 backdrop-blur-md border-b border-white/5 px-4 lg:px-8 py-4 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo Section */}
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => setTab("home")}
          id="nav-logo"
        >
          <div className="relative flex items-center justify-center">
            <div className="w-8 h-8 bg-emerald-500 flex items-center justify-center rounded-sm rotate-45 transition-transform group-hover:rotate-135 duration-500">
              <div className="w-4 h-4 border-2 border-black -rotate-45"></div>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-xl tracking-tight text-white">VISIONPLAY <span className="text-emerald-500 underline decoration-2 underline-offset-4">AI</span></span>
            </div>
            <p className="text-[10px] text-gray-500 font-mono tracking-tight group-hover:text-gray-400 transition-colors">Tactical Analytics Engine</p>
          </div>
        </div>

        {/* Center Tabs Navigation */}
        <div className="hidden md:flex items-center gap-1 bg-black/40 p-1 rounded-full border border-white/5 backdrop-blur-md">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-btn-${tab.id}`}
                onClick={() => setTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-emerald-400" : ""}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right Section: Backend Connectivity Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-black/40 border border-white/5 px-3 py-1.5 rounded-full text-xs font-mono">
            <span className="relative flex h-2 w-2">
              {backendLive === true ? (
                <>
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                </>
              ) : backendLive === false ? (
                <>
                  <span className="absolute inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </>
              ) : (
                <>
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400"></span>
                </>
              )}
            </span>
            <span className="text-gray-400 hidden sm:inline">
              {checkingBackend ? "Pinging..." : backendLive ? "LIVE" : "DEMO"}
            </span>
            {!checkingBackend && (
              <button
                onClick={retryBackend}
                className="hover:text-emerald-400 transition-colors text-[10px] text-gray-500 underline ml-1 cursor-pointer"
                title="Refresh API Connection State"
              >
                Reload
              </button>
            )}
          </div>
          
          <button 
            onClick={() => setTab("upload")}
            id="nav-cta-analyze"
            className="hidden sm:flex items-center gap-1.5 bg-white text-black hover:bg-emerald-400 font-display font-extrabold text-xs px-5 py-2.5 rounded-full transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] active:scale-95 cursor-pointer uppercase tracking-wider"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            Analyze Match
          </button>
        </div>
      </div>
      
      {/* Mobile Navigation Bar tabs */}
      <div className="md:hidden flex justify-around mt-4 pt-3 border-t border-white/5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setTab(tab.id)}
              className={`flex flex-col items-center gap-1 py-1 text-[11px] font-medium transition-all ${
                isActive ? "text-emerald-400 font-semibold" : "text-gray-400 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
