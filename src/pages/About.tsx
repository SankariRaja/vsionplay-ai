import React from "react";
import { Cpu, Layers, Grid, Database, BookOpen, FileCode, CheckCircle } from "lucide-react";

export default function AboutPage() {
  const pipelineSteps = [
    {
      icon: Cpu,
      title: "1. Object Detection (YOLOv8)",
      description: "Match video frames are processed to detect player bounding boxes, referee clusters, and the football. Running on top of TensorRT/CUDA, achieving up to 120 FPS on optimized GPUs."
    },
    {
      icon: Layers,
      title: "2. Temporal Association (ByteTrack)",
      description: "Individual player detections are tracked across subsequent frames, assigning unique identifier IDs. This maintains track continuity even under complex player overlaps or body occlusions."
    },
    {
      icon: Grid,
      title: "3. Spatial Homography (OpenCV)",
      description: "Using standard 2D pitch landmarks (penalty arcs, center spots), we compute the perspective warping matrix. This project coordinates from broadcasting camera angles to real tactical positions (X', Y') in meters."
    },
    {
      icon: Database,
      title: "4. Tactical Metrics Computation",
      description: "Compute continuous team centroids, defensive lines height, passes per defensive action (PPDA), and dynamic Voronoi diagrams to visualize zone control and pitch dominion ratio."
    }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-12 py-6" id="about-view">
      
      {/* Upper header */}
      <div className="space-y-2 border-b border-white/5 pb-6">
        <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold uppercase">
          <BookOpen className="w-4 h-4" />
          Technical Specs & Docs
        </div>
        <h1 className="font-display text-3xl font-extrabold text-white">About VisionPlay AI</h1>
        <p className="text-gray-400 text-sm max-w-2xl">
          VisionPlay AI is a professional, high-performance tactical analytics workspace designed to translate raw match broadcast video into structured physical coordinates.
        </p>
      </div>

      {/* CORE VISION PIPELINE INFOGRAPHIC */}
      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="font-display text-xl font-bold text-white">Computer Vision Pipeline Architecture</h2>
          <p className="text-gray-400 text-xs font-mono">FLOW DIAGRAM: MATCH_FEED_RAW → CORE INFERENCE → TACTICAL GRID</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pipelineSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={idx} className="bg-black/40 border border-white/5 p-6 rounded-2xl space-y-3 hover:border-emerald-500/30 transition-colors backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-black border border-white/10 flex items-center justify-center text-emerald-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-white">{step.title}</h3>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed pl-1">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* PLATFORM SCOPE & COMPLIANCE */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Box 1 */}
        <div className="bg-black/40 border border-white/5 p-5 rounded-2xl space-y-3 backdrop-blur-md">
          <h4 className="font-display font-bold text-white text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            Module 1 Blueprint
          </h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Module 1 establishes the baseline folder organization, CORS backend endpoints, file ingestion drag-and-drop structures, and beautiful tactical dashboards.
          </p>
        </div>

        {/* Box 2 */}
        <div className="bg-black/40 border border-white/5 p-5 rounded-2xl space-y-3 backdrop-blur-md">
          <h4 className="font-display font-bold text-white text-sm flex items-center gap-2">
            <FileCode className="w-4 h-4 text-emerald-400" />
            Modular Scalability
          </h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Code has been partitioned cleanly between Flask Python backend blueprints and modular React frontend components. Easy to inject custom models (YOLOv10, RT-DETR).
          </p>
        </div>

        {/* Box 3 */}
        <div className="bg-black/40 border border-white/5 p-5 rounded-2xl space-y-3 backdrop-blur-md">
          <h4 className="font-display font-bold text-white text-sm flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            Performance Optimizations
          </h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Supports standard REST handshakes, multi-threaded video streaming processing, and high-performance perspective coordinates projection.
          </p>
        </div>

      </section>

      {/* FAQ SECTION */}
      <section className="border-t border-white/5 pt-8 space-y-6">
        <h3 className="font-display text-lg font-bold text-white">Frequently Asked Questions</h3>
        <div className="space-y-4">
          <div className="bg-black/60 p-4 rounded-xl border border-white/5 space-y-1">
            <p className="text-sm font-semibold text-white">Is special camera equipment required?</p>
            <p className="text-xs text-gray-400">No. Standard broadcast streams or high-angle static cameras are completely sufficient. The OpenCV homography warping matrix dynamically maps angles to accurate coordinates.</p>
          </div>
          <div className="bg-black/60 p-4 rounded-xl border border-white/5 space-y-1">
            <p className="text-sm font-semibold text-white">Which tracking algorithms are supported?</p>
            <p className="text-xs text-gray-400">Our default backend uses YOLOv8 object detection paired with ByteTrack (association by bounding boxes overlap ratios) for maximum real-time performance.</p>
          </div>
        </div>
      </section>

    </div>
  );
}
