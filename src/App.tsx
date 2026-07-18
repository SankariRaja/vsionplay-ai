import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import UploadPage from "./pages/Upload";
import HeatmapsPage from "./pages/Heatmaps";
import AIInsightsPage from "./pages/AIInsights";
import AnalyticsPage from "./pages/Analytics";
import AIMatchIntelligence from "./pages/AIMatchIntelligence";
import AboutPage from "./pages/About";

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [backendLive, setBackendLive] = useState<boolean | null>(null);
  const [checkingBackend, setCheckingBackend] = useState<boolean>(true);

  // Ping the local backend on startup
  const checkBackendStatus = async () => {
    setCheckingBackend(true);
    try {
      // First try /api endpoint
      const response = await fetch("/api");
      if (response.ok) {
        const data = await response.json();
        if (data.message && data.message.includes("VisionPlay AI")) {
          setBackendLive(true);
          setCheckingBackend(false);
          return;
        }
      }
      
      // Fallback: try root / endpoint
      const rootResponse = await fetch("/");
      if (rootResponse.ok) {
        const data = await rootResponse.json();
        if (data.message && data.message.includes("VisionPlay AI")) {
          setBackendLive(true);
          setCheckingBackend(false);
          return;
        }
      }
      setBackendLive(false);
    } catch (error) {
      console.warn("Backend server not responding yet or in isolated frontend mode:", error);
      setBackendLive(false);
    } finally {
      setCheckingBackend(false);
    }
  };

  useEffect(() => {
    checkBackendStatus();
  }, []);

  // Simple dynamic page routing mapper
  const renderActivePage = () => {
    switch (currentTab) {
      case "home":
        return <Home onNavigate={(tab) => setCurrentTab(tab)} />;
      case "upload":
        return <UploadPage />;
      case "heatmaps":
        return <HeatmapsPage />;
      case "ai-insights":
        return <AIInsightsPage />;
      case "analytics":
        return <AnalyticsPage />;
      case "match-intelligence":
        return <AIMatchIntelligence />;
      case "about":
        return <AboutPage />;
      default:
        return <Home onNavigate={(tab) => setCurrentTab(tab)} />;
    }
  };

  return (
    <div className="min-h-screen bg-pitch-dark text-gray-100 flex flex-col justify-between" id="app-root">
      
      {/* Dynamic top bar notifier if API is offline / in demo simulation mode */}
      <AnimatePresence>
        {backendLive === false && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-amber-500/10 border-b border-amber-500/20 text-amber-300 text-xs px-4 py-2.5 text-center font-mono flex items-center justify-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
            <span>Local API Off / Running in Client-Side Simulation Mode. Ingested files will execute mock-inference.</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col flex-grow">
        {/* Navigation Head */}
        <NavBar
          currentTab={currentTab}
          setTab={setCurrentTab}
          backendLive={backendLive}
          checkingBackend={checkingBackend}
          retryBackend={checkBackendStatus}
        />

        {/* Core dynamic body with page transitions */}
        <main className="flex-grow max-w-7xl w-full mx-auto px-4 lg:px-8 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
            >
              {renderActivePage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Footer Section */}
      <Footer />
    </div>
  );
}
