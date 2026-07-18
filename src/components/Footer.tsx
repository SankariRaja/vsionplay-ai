import React from "react";
import { Cpu, Shield, HelpCircle, FileText } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black/60 border-t border-white/5 mt-20 pt-12 pb-8 px-4 lg:px-8 backdrop-blur-md">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        
        {/* Brand Information */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <span className="font-display font-bold text-lg tracking-wider text-white">VISIONPLAY</span>
            <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono font-bold">AI</span>
          </div>
          <p className="text-sm text-gray-400 max-w-sm mb-4">
            Next-generation football analytics platform. Applying spatial tracking, semantic scene understanding, and neural posture estimators to raw video feeds.
          </p>
          <div className="flex items-center gap-1.5 text-xs text-gray-500 font-mono">
            <Cpu className="w-3.5 h-3.5" />
            <span>Core v1.0.0-Beta • Module 1 Blueprint</span>
          </div>
        </div>

        {/* Tactical Modules Links */}
        <div>
          <h4 className="font-display font-bold text-xs uppercase tracking-wider text-white mb-4">Platform Stack</h4>
          <ul className="space-y-2 text-sm text-gray-400 font-mono text-[13px]">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              YOLOv8 Objects
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              ByteTrack Multi-Object
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              OpenCV Homography
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-600"></span>
              Keypoint Pose (Module 2)
            </li>
          </ul>
        </div>

        {/* Resources & Support */}
        <div>
          <h4 className="font-display font-bold text-xs uppercase tracking-wider text-white mb-4">Documentation</h4>
          <ul className="space-y-2 text-sm text-gray-400 text-[13px]">
            <li>
              <a href="#about" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-gray-500" />
                <span>Architecture Spec</span>
              </a>
            </li>
            <li>
              <a href="#rules" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-gray-500" />
                <span>Privacy & Upload Policy</span>
              </a>
            </li>
            <li>
              <a href="#help" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-gray-500" />
                <span>Coaches Handbook</span>
              </a>
            </li>
          </ul>
        </div>

      </div>

      {/* Copy & Status Bottom Bar */}
      <div className="max-w-7xl mx-auto pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 font-mono">
        <p>© {currentYear} VisionPlay AI. All rights reserved. Built for sports analysts.</p>
        <div className="flex items-center gap-4">
          <span>Version 1.0.0 (Local Dev)</span>
        </div>
      </div>
    </footer>
  );
}
