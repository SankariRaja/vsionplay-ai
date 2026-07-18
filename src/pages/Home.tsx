import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Play, 
  TrendingUp, 
  Map, 
  UserCheck, 
  Target, 
  Activity, 
  ArrowRight, 
  Video, 
  Award, 
  Cpu, 
  Shield, 
  Zap, 
  Maximize2, 
  Compass, 
  Gauge, 
  Layers 
} from "lucide-react";

interface HomeProps {
  onNavigate: (tab: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [activeTelemetryFrame, setActiveTelemetryFrame] = useState(240);
  const [simulatorSpeed, setSimulatorSpeed] = useState<"1x" | "2x" | "4x">("1x");

  // Run a continuous frame counter to simulate real-time ML inference
  useEffect(() => {
    const delay = simulatorSpeed === "1x" ? 150 : simulatorSpeed === "2x" ? 70 : 30;
    const interval = setInterval(() => {
      setActiveTelemetryFrame((prev) => (prev >= 600 ? 100 : prev + 1));
    }, delay);
    return () => clearInterval(interval);
  }, [simulatorSpeed]);

  const features = [
    {
      icon: UserCheck,
      title: "Tactical Player Detection",
      description: "Automated YOLOv8 deep learning player identification, jersey color grouping, and referee segmentation inside broadcast footage.",
      badge: "Inference Engine",
      stats: "99.4% Recall",
      color: "from-emerald-500/20 to-teal-500/5",
      borderColor: "group-hover:border-emerald-500/40"
    },
    {
      icon: TrendingUp,
      title: "Spatio-Temporal Tracking",
      description: "Seamless multi-object identity persistence with optimized ByteTrack association. Keeps tracks unique even during dense overlaps.",
      badge: "Identity Core",
      stats: "0.01s Latency",
      color: "from-blue-500/20 to-indigo-500/5",
      borderColor: "group-hover:border-blue-500/40"
    },
    {
      icon: Map,
      title: "2D Pitch Homography",
      description: "Perspective orthorectification converting raw broadcast cameras to standardized, uniform 2D plane coordinate maps automatically.",
      badge: "Warp Matrix",
      stats: "H-Matrix Active",
      color: "from-amber-500/20 to-orange-500/5",
      borderColor: "group-hover:border-amber-500/40"
    },
    {
      icon: Target,
      title: "Automated Match Intelligence",
      description: "Instantly analyze team compactness, defensive block depth, high press periods, and receive actionable coach insights powered by AI.",
      badge: "Tactical AI",
      stats: "Instant Report",
      color: "from-purple-500/20 to-fuchsia-500/5",
      borderColor: "group-hover:border-purple-500/40"
    }
  ];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <div className="space-y-24 py-4" id="home-view">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl border border-pitch-border bg-[#030603] p-6 sm:p-10 md:p-16 text-center">
        
        {/* Subtle Pitch Grass Grid lines background decoration */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-emerald-500"></div>
          <div className="absolute left-1/2 top-0 bottom-0 border-l-2 border-dashed border-emerald-500"></div>
          <div className="absolute inset-0 grid grid-cols-12 grid-rows-8 border border-emerald-500/40"></div>
        </div>

        {/* Ambient premium radial glow behind content */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none"></div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto space-y-8">
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 px-4 py-1.5 rounded-full text-xs font-mono font-semibold uppercase tracking-wider mx-auto"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
            </span>
            Spatio-Temporal Scene Understanding // Gen-4
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="space-y-4"
          >
            <h1 className="font-display text-4xl sm:text-6xl md:text-8xl font-black text-white tracking-tighter leading-[0.92] uppercase">
              PRECISION FIELD <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-400 font-extrabold italic">
                INTELLIGENCE
              </span>
            </h1>
            <p className="text-gray-400 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              Harnessing YOLOv8 and orthorectified homography matrices to translate raw football footage into structured tactical tracking data, spatial heatmaps, and automatic coaching insights.
            </p>
          </motion.div>

          {/* Action buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 max-w-md mx-auto"
          >
            <button
              onClick={() => onNavigate("upload")}
              id="hero-cta-upload"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black font-display font-extrabold text-xs px-8 py-4 rounded-xl transition-all cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] uppercase tracking-wider"
            >
              <Video className="w-4 h-4 fill-current" />
              Ingest Match Clip ⚡
            </button>
            <button
              onClick={() => onNavigate("analytics")}
              id="hero-cta-explore"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#0c140e] border border-white/10 text-white hover:bg-white/5 transition-all text-xs font-mono font-bold px-8 py-4 rounded-xl cursor-pointer uppercase tracking-wider"
            >
              Interactive Demo
              <ArrowRight className="w-4 h-4 text-emerald-400" />
            </button>
          </motion.div>
        </div>

        {/* Live Interactive Pitch Bounded Overlay (Representing Tracking Interface) */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="relative mt-16 border border-white/5 rounded-2xl overflow-hidden bg-[#040805]/90 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.5)] max-w-3xl mx-auto p-4 md:p-6 group"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-4 mb-4 gap-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="text-[10px] sm:text-xs font-mono font-black text-gray-300 uppercase tracking-wider">
                YOLOv8 + ByteTrack Telemetry Stream
              </span>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-black/50 px-2 py-1 rounded border border-white/5">
                <span className="text-[9px] font-mono text-gray-500 uppercase">Speed:</span>
                {["1x", "2x", "4x"].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => setSimulatorSpeed(spd as any)}
                    className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                      simulatorSpeed === spd 
                        ? "bg-emerald-500 text-black" 
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    {spd}
                  </button>
                ))}
              </div>
              <span className="text-[10px] text-gray-500 font-mono hidden sm:inline">GPU_ACCEL: CUDA_12_X</span>
            </div>
          </div>
          
          {/* Video / Tactical Pitch Simulation Stage */}
          <div className="relative h-64 sm:h-80 md:h-96 w-full rounded-xl bg-[#020402] border border-white/5 flex items-center justify-center overflow-hidden">
            
            {/* Draw Pitch Grid overlay */}
            <div className="absolute inset-0 bg-[#081109] opacity-50">
              <div className="absolute inset-4 border border-emerald-500/20"></div>
              {/* Midfield line & Circle */}
              <div className="absolute left-1/2 top-4 bottom-4 border-l border-emerald-500/25"></div>
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border border-emerald-500/25"></div>
              {/* Penalty Boxes */}
              <div className="absolute left-4 top-1/4 bottom-1/4 w-24 border-r border-t border-b border-emerald-500/20"></div>
              <div className="absolute right-4 top-1/4 bottom-1/4 w-24 border-l border-t border-b border-emerald-500/20"></div>
            </div>

            {/* Bouncing grid point markers representing homography coordinates */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
              <div className="absolute top-1/4 left-1/3 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></div>
              <div className="absolute top-2/3 right-1/4 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" style={{ animationDelay: "0.8s" }}></div>
            </div>

            {/* Simulated Players Bounding Boxes */}
            <motion.div 
              animate={{
                x: [0, 20, -10, 0],
                y: [0, -15, 10, 0]
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-1/3 left-1/4 flex flex-col items-center"
            >
              <div className="relative border border-sky-400 bg-sky-400/10 px-2.5 py-1 rounded text-[9px] font-mono text-sky-300">
                <span className="font-bold">[ID 14] RM_RODRI</span>
                <span className="absolute -top-1.5 -left-1.5 w-2 h-2 border-t-2 border-l-2 border-sky-400"></span>
                <span className="absolute -bottom-1.5 -right-1.5 w-2 h-2 border-b-2 border-r-2 border-sky-400"></span>
              </div>
              <div className="w-2 h-2 bg-sky-400 rounded-full mt-1.5 shadow-[0_0_10px_#38bdf8]"></div>
            </motion.div>

            <motion.div 
              animate={{
                x: [0, -25, 15, 0],
                y: [0, 20, -10, 0]
              }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
            >
              <div className="relative border border-rose-500 bg-rose-500/10 px-2.5 py-1 rounded text-[9px] font-mono text-rose-300">
                <span className="font-bold">[ID 09] ST_HAALAND</span>
                <span className="absolute -top-1.5 -left-1.5 w-2 h-2 border-t-2 border-l-2 border-rose-500"></span>
                <span className="absolute -bottom-1.5 -right-1.5 w-2 h-2 border-b-2 border-r-2 border-rose-500"></span>
              </div>
              <div className="w-2 h-2 bg-rose-500 rounded-full mt-1.5 shadow-[0_0_10px_#f43f5e]"></div>
            </motion.div>

            {/* Ball Track Vector */}
            <motion.div 
              animate={{
                x: [0, 45, -30, 0],
                y: [0, 25, -20, 0]
              }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-[46%] left-[43%] flex flex-col items-center z-20"
            >
              <div className="relative bg-amber-400 text-black text-[8px] font-mono px-1 rounded-sm font-black mb-1">
                BALL
              </div>
              <div className="w-2 h-2 bg-white rounded-full border border-black animate-bounce shadow-[0_0_12px_rgba(255,255,255,0.8)]"></div>
            </motion.div>

            {/* Left Box player */}
            <motion.div 
              animate={{
                x: [0, 10, -20, 0],
                y: [0, 15, -10, 0]
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-2/3 left-[70%] flex flex-col items-center"
            >
              <div className="relative border border-sky-400 bg-sky-400/10 px-2.5 py-1 rounded text-[9px] font-mono text-sky-300">
                <span className="font-bold">[ID 17] CB_DIAS</span>
                <span className="absolute -top-1.5 -left-1.5 w-2 h-2 border-t-2 border-l-2 border-sky-400"></span>
                <span className="absolute -bottom-1.5 -right-1.5 w-2 h-2 border-b-2 border-r-2 border-sky-400"></span>
              </div>
              <div className="w-2 h-2 bg-sky-400 rounded-full mt-1.5 shadow-[0_0_10px_#38bdf8]"></div>
            </motion.div>

            {/* Overlay Grid UI info */}
            <div className="absolute bottom-4 left-4 bg-black/90 border border-white/5 rounded-xl px-3 py-2.5 text-[9px] sm:text-[10px] font-mono space-y-1 text-left">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-500"></span>
                <span className="text-gray-300 font-bold">Team A (Blue): 4-3-3 Block</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                <span className="text-gray-300 font-bold">Team B (Red): 4-5-1 Low Block</span>
              </div>
            </div>

            <div className="absolute bottom-4 right-4 bg-black/90 border border-white/5 rounded-xl px-3 py-2.5 text-[9px] sm:text-[10px] font-mono text-emerald-400 text-right">
              <div>FRAME: #{activeTelemetryFrame}</div>
              <div className="text-[9px] text-gray-500">Warp Precision: 99.85%</div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* PLATFORM OVERVIEW / SPORTS TECHNOLOGY FOCUS */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-mono font-medium">
              <Layers className="w-3.5 h-3.5" /> High-Fidelity Homography Mapping
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-black text-white uppercase tracking-tight">
              SCENE UNDERSTANDING FOR THE MODERNDAY COACH
            </h2>
            <p className="text-gray-400 leading-relaxed text-sm sm:text-base">
              Standard broadcast data tracks only ball outcomes (passes complete, shots attempted). <strong className="text-white">VisionPlay AI</strong> uses state-of-the-art computer vision to map entire player coordinate matrices across space and time.
            </p>
            <p className="text-gray-400 leading-relaxed text-sm sm:text-base">
              By isolating teams, correcting camera panning parallax with homography transforms, and modeling pocket openings, you get a continuous, objective blueprint of your matches.
            </p>
            
            <div className="grid grid-cols-2 gap-6 pt-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/25">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold font-mono text-white uppercase tracking-wider">Coach-Grade Analysis</h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">Conforms to standard Wyscout and StatsBomb tactical spacing conventions.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/25">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold font-mono text-white uppercase tracking-wider font-mono">Edge GPU Processing</h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed font-sans">Leverages highly optimized YOLOv8 architectures for frame-rate efficiency.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Homography Grid Visual Block */}
          <div className="bg-[#060a07] border border-emerald-500/10 rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/[0.02] rounded-full blur-2xl"></div>
            
            <div className="flex items-center justify-between text-xs font-mono border-b border-white/5 pb-4">
              <span className="text-gray-300 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-emerald-400" /> Orthorectified Warp Matrix
              </span>
              <span className="text-emerald-400">ACTIVE PROJECTION</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-4 bg-black/90 rounded-xl border border-white/5">
                <span className="text-gray-500 block mb-1">Broadcaster View (X, Y)</span>
                <span className="text-white block font-extrabold text-sm font-mono">1920 × 1080px</span>
                <span className="text-[10px] text-gray-500 mt-2 block leading-relaxed">Subject to lens parallax, dynamic zoom, and panning skews.</span>
              </div>
              <div className="p-4 bg-emerald-950/20 rounded-xl border border-emerald-500/20">
                <span className="text-emerald-400 block mb-1">Warped Coordinates (X', Y')</span>
                <span className="text-white block font-extrabold text-sm font-mono">105m × 68m Grid</span>
                <span className="text-[10px] text-emerald-400 mt-2 block leading-relaxed">Perfect uniform 2D plane coordinate system for pitch occupancy.</span>
              </div>
            </div>

            <div className="bg-black/90 p-4 rounded-xl border border-white/5 space-y-3 font-mono text-xs">
              <p className="text-white font-bold uppercase tracking-wider text-[10px] text-gray-400">Instant Matrix Transform (H):</p>
              <div className="bg-neutral-950 p-3 rounded border border-white/5 overflow-x-auto text-emerald-400 text-[11px] leading-relaxed select-all">
                <code>
                  [  1.4827e-01, -2.4931e-02,  2.8341e+02 ] <br />
                  [  3.9211e-02,  4.1129e-01, -1.9424e+02 ] <br />
                  [  1.0423e-05, -3.9215e-04,  1.0000e+00 ]
                </code>
              </div>
              <div className="flex justify-between items-center text-[10px] text-gray-500 font-mono">
                <span>Transformation Rate: 29.97 FPS</span>
                <span>Error Threshold: ε &lt; 0.015</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* COMPREHENSIVE PLATFORM CAPABILITIES */}
      <section className="space-y-12 px-4">
        <div className="text-center space-y-3">
          <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3.5 py-1 rounded-full font-mono uppercase font-semibold">
            System Capabilities
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">PLATFORM MODULES STATUS</h2>
          <p className="text-gray-400 max-w-xl mx-auto text-xs sm:text-sm">
            Core mathematical engines and tracking modules fully active and ready for match intelligence logs.
          </p>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div 
                key={idx}
                variants={itemVariants}
                id={`feature-card-${idx}`}
                className="bg-[#050805]/90 border border-white/5 hover:border-emerald-500/30 p-6 rounded-2xl transition-all hover:-translate-y-1 flex flex-col justify-between group backdrop-blur-md"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-black border border-white/10 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-black transition-all">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-extrabold text-base text-white group-hover:text-emerald-400 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-gray-400 text-xs sm:text-sm leading-relaxed font-sans">
                    {feature.description}
                  </p>
                </div>
                
                <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between text-[10px] font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                    <span className="text-gray-500">{feature.badge}</span>
                  </div>
                  <span className="text-emerald-400 font-bold bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                    {feature.stats}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

    </div>
  );
}
