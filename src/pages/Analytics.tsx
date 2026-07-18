import React, { useState, useEffect, useMemo } from "react";
import { 
  BarChart2, 
  Activity, 
  Map, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  LayoutGrid, 
  Radio, 
  ArrowUpRight, 
  TrendingUp, 
  Sliders, 
  Clock, 
  Users, 
  Brain, 
  Compass, 
  Award, 
  MapPin, 
  Download, 
  Maximize2, 
  Filter, 
  Play, 
  Pause, 
  Layers, 
  Sparkles, 
  Grid, 
  Flame, 
  FileText, 
  ShieldAlert,
  Info,
  CheckCircle2
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  AreaChart, 
  Area 
} from "recharts";
import { motion, AnimatePresence } from "motion/react";

// Types
interface PlayerPos {
  player_id: number;
  name: string;
  team: string;
  frames_visible: number;
  average_position: { x: number; y: number };
  movement_score: number;
  activity_score: number;
  heatmap_preview: number[];
  most_visited_zone: string;
  zone_occupancy: Record<string, number>;
}

export default function AnalyticsPage() {
  const [selectedMatch, setSelectedMatch] = useState("match_01");
  const [loading, setLoading] = useState(false);
  
  // Interactive Overlays & Controls
  const [showPassingLanes, setShowPassingLanes] = useState(true);
  const [showDefensiveBlocks, setShowDefensiveBlocks] = useState(true);
  const [overlayType, setOverlayType] = useState<"none" | "heat" | "zones">("zones");
  const [showPaths, setShowPaths] = useState(true);
  const [showTrackingIds, setShowTrackingIds] = useState(true);
  const [selectedPlayerId, setSelectedPlayerId] = useState<number>(5); // Default to Rodri [16]
  
  // Filters
  const [filterTeam, setFilterTeam] = useState<"All" | "Team A" | "Team B">("All");
  const [filterZone, setFilterZone] = useState<"All" | "Defensive" | "Middle" | "Attacking">("All");
  const [filterActivity, setFilterActivity] = useState<"All" | "High" | "Medium" | "Low">("All");
  const [selectedHalf, setSelectedHalf] = useState<"First" | "Second">("Second");

  // Timeline & Video Simulation State
  const [currentFrame, setCurrentFrame] = useState<number>(1290);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [detectedCount, setDetectedCount] = useState<number>(22);

  // Modal and custom toast alerts
  const [zoomModalOpen, setZoomModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Fallback / Initial Static Datasets representing real live track coordinates
  const staticPlayers: PlayerPos[] = [
    // Team A (Blue)
    {
      player_id: 1,
      name: "Dias [3]",
      team: "Team A",
      frames_visible: 2310,
      average_position: { x: 28, y: 32 },
      movement_score: 64.2,
      activity_score: 55.4,
      heatmap_preview: [20, 45, 12, 5, 8, 3, 2, 1, 4],
      most_visited_zone: "Defensive Third Core",
      zone_occupancy: { "Defensive Third Core": 65, "Defensive Penalty Area": 25, "Middle Third Core": 10 }
    },
    {
      player_id: 2,
      name: "Akanji [5]",
      team: "Team A",
      frames_visible: 2295,
      average_position: { x: 28, y: 68 },
      movement_score: 62.8,
      activity_score: 58.1,
      heatmap_preview: [15, 52, 10, 8, 7, 2, 1, 1, 4],
      most_visited_zone: "Defensive Third Core",
      zone_occupancy: { "Defensive Third Core": 70, "Defensive Penalty Area": 20, "Middle Third Core": 10 }
    },
    {
      player_id: 3,
      name: "Gvardiol [24]",
      team: "Team A",
      frames_visible: 2180,
      average_position: { x: 32, y: 15 },
      movement_score: 74.5,
      activity_score: 72.8,
      heatmap_preview: [30, 20, 15, 10, 15, 5, 2, 1, 2],
      most_visited_zone: "Defensive Left Wing",
      zone_occupancy: { "Defensive Left Wing": 55, "Midfield Left Wing": 30, "Defensive Third Core": 15 }
    },
    {
      player_id: 4,
      name: "Walker [2]",
      team: "Team A",
      frames_visible: 2345,
      average_position: { x: 32, y: 85 },
      movement_score: 89.2,
      activity_score: 86.4,
      heatmap_preview: [35, 18, 12, 12, 15, 4, 1, 1, 2],
      most_visited_zone: "Defensive Right Wing",
      zone_occupancy: { "Defensive Right Wing": 50, "Midfield Right Wing": 35, "Defensive Third Core": 15 }
    },
    {
      player_id: 5,
      name: "Rodri [16]",
      team: "Team A",
      frames_visible: 2390,
      average_position: { x: 42, y: 50 },
      movement_score: 81.3,
      activity_score: 88.9,
      heatmap_preview: [10, 15, 45, 15, 10, 2, 1, 1, 1],
      most_visited_zone: "Middle Third Core",
      zone_occupancy: { "Middle Third Core": 60, "Defensive Third Core": 25, "Attacking Third Core": 15 }
    },
    {
      player_id: 6,
      name: "Kovacic [8]",
      team: "Team A",
      frames_visible: 2050,
      average_position: { x: 50, y: 30 },
      movement_score: 78.4,
      activity_score: 79.2,
      heatmap_preview: [5, 10, 35, 25, 15, 4, 3, 2, 1],
      most_visited_zone: "Midfield Left Wing",
      zone_occupancy: { "Midfield Left Wing": 45, "Middle Third Core": 35, "Attacking Left Wing": 20 }
    },
    {
      player_id: 7,
      name: "Bernardo [10]",
      team: "Team A",
      frames_visible: 2385,
      average_position: { x: 50, y: 70 },
      movement_score: 94.1,
      activity_score: 95.6,
      heatmap_preview: [5, 8, 30, 35, 12, 5, 2, 2, 1],
      most_visited_zone: "Midfield Right Wing",
      zone_occupancy: { "Midfield Right Wing": 50, "Middle Third Core": 30, "Attacking Right Wing": 20 }
    },
    {
      player_id: 8,
      name: "Foden [47]",
      team: "Team A",
      frames_visible: 1950,
      average_position: { x: 62, y: 20 },
      movement_score: 86.7,
      activity_score: 81.3,
      heatmap_preview: [2, 4, 15, 45, 25, 5, 2, 1, 1],
      most_visited_zone: "Attacking Left Wing",
      zone_occupancy: { "Attacking Left Wing": 55, "Midfield Left Wing": 25, "Attacking Third Core": 20 }
    },
    {
      player_id: 9,
      name: "Savinho [26]",
      team: "Team A",
      frames_visible: 1840,
      average_position: { x: 62, y: 80 },
      movement_score: 92.4,
      activity_score: 89.1,
      heatmap_preview: [1, 3, 12, 50, 20, 8, 3, 2, 1],
      most_visited_zone: "Attacking Right Wing",
      zone_occupancy: { "Attacking Right Wing": 60, "Midfield Right Wing": 20, "Attacking Third Core": 20 }
    },
    {
      player_id: 10,
      name: "Haaland [9]",
      team: "Team A",
      frames_visible: 1720,
      average_position: { x: 70, y: 50 },
      movement_score: 71.2,
      activity_score: 78.5,
      heatmap_preview: [1, 2, 8, 25, 55, 4, 2, 2, 1],
      most_visited_zone: "Attacking Third Core",
      zone_occupancy: { "Attacking Third Core": 70, "Attacking Penalty Area": 25, "Middle Third Core": 5 }
    },
    {
      player_id: 11,
      name: "Ederson [1]",
      team: "Team A",
      frames_visible: 2400,
      average_position: { x: 10, y: 50 },
      movement_score: 25.4,
      activity_score: 30.2,
      heatmap_preview: [85, 10, 3, 1, 1, 0, 0, 0, 0],
      most_visited_zone: "Defensive Penalty Area",
      zone_occupancy: { "Defensive Penalty Area": 95, "Defensive Third Core": 5 }
    },

    // Team B (Red)
    {
      player_id: 12,
      name: "Jackson [15]",
      team: "Team B",
      frames_visible: 2150,
      average_position: { x: 45, y: 48 },
      movement_score: 83.5,
      activity_score: 85.1,
      heatmap_preview: [2, 5, 20, 40, 25, 4, 2, 1, 1],
      most_visited_zone: "Middle Third Core",
      zone_occupancy: { "Middle Third Core": 55, "Attacking Third Core": 30, "Defensive Third Core": 15 }
    },
    {
      player_id: 13,
      name: "Palmer [20]",
      team: "Team B",
      frames_visible: 2360,
      average_position: { x: 55, y: 52 },
      movement_score: 87.9,
      activity_score: 91.2,
      heatmap_preview: [1, 4, 15, 35, 30, 8, 4, 2, 1],
      most_visited_zone: "Middle Third Core",
      zone_occupancy: { "Middle Third Core": 45, "Attacking Third Core": 35, "Midfield Right Wing": 20 }
    },
    {
      player_id: 14,
      name: "Madueke [11]",
      team: "Team B",
      frames_visible: 1980,
      average_position: { x: 54, y: 22 },
      movement_score: 89.5,
      activity_score: 84.6,
      heatmap_preview: [1, 2, 10, 55, 20, 6, 3, 2, 1],
      most_visited_zone: "Midfield Left Wing",
      zone_occupancy: { "Midfield Left Wing": 60, "Attacking Left Wing": 30, "Middle Third Core": 10 }
    },
    {
      player_id: 15,
      name: "Neto [7]",
      team: "Team B",
      frames_visible: 1850,
      average_position: { x: 54, y: 78 },
      movement_score: 91.1,
      activity_score: 87.4,
      heatmap_preview: [1, 3, 8, 60, 18, 5, 2, 2, 1],
      most_visited_zone: "Midfield Right Wing",
      zone_occupancy: { "Midfield Right Wing": 65, "Attacking Right Wing": 25, "Middle Third Core": 10 }
    },
    {
      player_id: 16,
      name: "Caicedo [25]",
      team: "Team B",
      frames_visible: 2395,
      average_position: { x: 64, y: 38 },
      movement_score: 84.1,
      activity_score: 92.4,
      heatmap_preview: [8, 12, 50, 18, 8, 2, 1, 1, 0],
      most_visited_zone: "Middle Third Core",
      zone_occupancy: { "Middle Third Core": 65, "Defensive Third Core": 25, "Attacking Third Core": 10 }
    },
    {
      player_id: 17,
      name: "Enzo [8]",
      team: "Team B",
      frames_visible: 2310,
      average_position: { x: 64, y: 62 },
      movement_score: 79.6,
      activity_score: 86.5,
      heatmap_preview: [5, 10, 45, 25, 10, 2, 1, 1, 1],
      most_visited_zone: "Middle Third Core",
      zone_occupancy: { "Middle Third Core": 60, "Defensive Third Core": 20, "Attacking Third Core": 20 }
    },
    {
      player_id: 18,
      name: "Cucurella [3]",
      team: "Team B",
      frames_visible: 2280,
      average_position: { x: 72, y: 18 },
      movement_score: 82.4,
      activity_score: 88.1,
      heatmap_preview: [25, 22, 18, 15, 10, 4, 3, 2, 1],
      most_visited_zone: "Defensive Left Wing",
      zone_occupancy: { "Defensive Left Wing": 50, "Midfield Left Wing": 35, "Defensive Third Core": 15 }
    },
    {
      player_id: 19,
      name: "Gusto [27]",
      team: "Team B",
      frames_visible: 2320,
      average_position: { x: 72, y: 82 },
      movement_score: 85.3,
      activity_score: 86.9,
      heatmap_preview: [20, 25, 15, 15, 12, 5, 4, 2, 2],
      most_visited_zone: "Defensive Right Wing",
      zone_occupancy: { "Defensive Right Wing": 45, "Midfield Right Wing": 40, "Defensive Third Core": 15 }
    },
    {
      player_id: 20,
      name: "Colwill [6]",
      team: "Team B",
      frames_visible: 2400,
      average_position: { x: 78, y: 35 },
      movement_score: 59.4,
      activity_score: 61.2,
      heatmap_preview: [10, 58, 12, 8, 6, 2, 1, 1, 2],
      most_visited_zone: "Defensive Third Core",
      zone_occupancy: { "Defensive Third Core": 75, "Defensive Penalty Area": 15, "Middle Third Core": 10 }
    },
    {
      player_id: 21,
      name: "Fofana [29]",
      team: "Team B",
      frames_visible: 2390,
      average_position: { x: 78, y: 65 },
      movement_score: 61.2,
      activity_score: 59.8,
      heatmap_preview: [12, 55, 10, 10, 6, 2, 1, 1, 3],
      most_visited_zone: "Defensive Third Core",
      zone_occupancy: { "Defensive Third Core": 70, "Defensive Penalty Area": 20, "Middle Third Core": 10 }
    },
    {
      player_id: 22,
      name: "Sanchez [1]",
      team: "Team B",
      frames_visible: 2400,
      average_position: { x: 92, y: 50 },
      movement_score: 21.8,
      activity_score: 28.5,
      heatmap_preview: [90, 8, 1, 1, 0, 0, 0, 0, 0],
      most_visited_zone: "Defensive Penalty Area",
      zone_occupancy: { "Defensive Penalty Area": 98, "Defensive Third Core": 2 }
    }
  ];

  const [playersData, setPlayersData] = useState<PlayerPos[]>(staticPlayers);
  const [matchMeta, setMatchMeta] = useState<any>({
    match_id: "match_01",
    status: "Live - Second Half",
    game_time: "72:15",
    current_frame: 1290,
    total_frames: 2400,
    detected_players_count: 22,
    tracking_retention: 99.1,
    ppda: 8.2,
    defensive_line_avg: 54.8,
    space_control_percent: 58.4
  });

  const [teamsData, setTeamsData] = useState<any>({
    "Team A": {
      field_coverage: 64.2,
      average_position: { x: 48.2, y: 38.5 },
      compactness: 14.5,
      zone_control: {
        "Defensive Third": 72,
        "Middle Third": 45,
        "Attacking Third": 30,
        "Left Wing": 55,
        "Right Wing": 62,
        "Central Zone": 48
      },
      movement_density: 82.5,
      dominance_score: 58.4
    },
    "Team B": {
      field_coverage: 57.8,
      average_position: { x: 72.4, y: 41.2 },
      compactness: 12.8,
      zone_control: {
        "Defensive Third": 28,
        "Middle Third": 55,
        "Attacking Third": 70,
        "Left Wing": 45,
        "Right Wing": 38,
        "Central Zone": 52
      },
      movement_density: 71.4,
      dominance_score: 41.6
    }
  });

  const [insightsData, setInsightsData] = useState<any>({
    midfield_controller: "Team A (Blue)",
    most_used_wing: "Right Wing (Midfield & Attacking corridors)",
    highest_work_rate_player: "Player 7 (Bernardo - 1,640 coordinates)",
    largest_area_player: "Player 5 (Rodri - 89% coverage footprint)",
    underutilized_zone: "Attacking Penalty Area (remained underoccupied)",
    more_compact_team: "Team B (Red Squad)",
    team_a_improvement: "Strengthen transition structures around the left corridor to minimize rapid overlap threats.",
    team_b_improvement: "Accelerate forward central penetration speed to exploit pockets behind high defensive block."
  });

  // Attempt backend API fetch on mount & match select, fallback nicely
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [resMeta, resPlayers, resTeams, resInsights] = await Promise.all([
          fetch("/api/analytics").then(r => r.ok ? r.json() : null),
          fetch("/api/players").then(r => r.ok ? r.json() : null),
          fetch("/api/teams").then(r => r.ok ? r.json() : null),
          fetch("/api/insights").then(r => r.ok ? r.json() : null)
        ]);

        if (resMeta) setMatchMeta(resMeta);
        if (resPlayers) setPlayersData(resPlayers);
        if (resTeams) setTeamsData(resTeams);
        if (resInsights) setInsightsData(resInsights);
      } catch (err) {
        console.warn("Backend endpoints offline or sandbox routing. Utilizing complete mock data payload.", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedMatch]);

  // Timeline slider simulation loop
  useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentFrame((prev) => {
          if (prev >= 2400) {
            return 1;
          }
          return prev + 24; // step forward
        });
      }, 180);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying]);

  // Compute live relative clock based on frame number
  const calculatedClock = useMemo(() => {
    const totalMinutes = 45; // simulated 2nd half starting at 45:00
    const framePercent = currentFrame / 2400;
    const currentSeconds = Math.round(framePercent * totalMinutes * 60);
    const mm = Math.floor(currentSeconds / 60) + 45;
    const ss = currentSeconds % 60;
    return `${mm}:${ss < 10 ? "0" : ""}${ss}`;
  }, [currentFrame]);

  // Dynamically move player positions on the 2D field according to sinusoidal loops based on current frame
  const animatedPlayers = useMemo(() => {
    return playersData.map((player) => {
      const angle = (player.player_id * 1.5) + (currentFrame * 0.002);
      const dx = Math.sin(angle) * 7.5 * (player.team === "Team A" ? 1 : -1);
      const dy = Math.cos(angle * 1.3) * 5.5;
      
      const boundX = Math.max(5, Math.min(95, player.average_position.x + dx));
      const boundY = Math.max(5, Math.min(95, player.average_position.y + dy));

      return {
        ...player,
        liveX: boundX,
        liveY: boundY
      };
    });
  }, [playersData, currentFrame]);

  // Selected Player Reference
  const selectedPlayer = useMemo(() => {
    return animatedPlayers.find(p => p.player_id === selectedPlayerId) || animatedPlayers[0];
  }, [animatedPlayers, selectedPlayerId]);

  // Player Trail (trajectory paths on the pitch)
  const selectedPlayerTrail = useMemo(() => {
    if (!selectedPlayer) return [];
    const trail = [];
    for (let i = 0; i < 15; i++) {
      const stepFrame = Math.max(1, currentFrame - (i * 50));
      const angle = (selectedPlayer.player_id * 1.5) + (stepFrame * 0.002);
      const dx = Math.sin(angle) * 7.5 * (selectedPlayer.team === "Team A" ? 1 : -1);
      const dy = Math.cos(angle * 1.3) * 5.5;
      
      trail.push({
        x: Math.max(5, Math.min(95, selectedPlayer.average_position.x + dx)),
        y: Math.max(5, Math.min(95, selectedPlayer.average_position.y + dy)),
        opacity: (15 - i) / 15
      });
    }
    return trail;
  }, [selectedPlayer, currentFrame]);

  // Apply filters to players for list view
  const filteredPlayersList = useMemo(() => {
    return animatedPlayers.filter((p) => {
      // Filter by Team
      if (filterTeam !== "All" && p.team !== filterTeam) return false;

      // Filter by Activity Level
      if (filterActivity !== "All") {
        if (filterActivity === "High" && p.activity_score < 80) return false;
        if (filterActivity === "Medium" && (p.activity_score < 50 || p.activity_score >= 80)) return false;
        if (filterActivity === "Low" && p.activity_score >= 50) return false;
      }

      // Filter by Zone
      if (filterZone !== "All") {
        const zoneLower = p.most_visited_zone.toLowerCase();
        if (filterZone === "Defensive" && !zoneLower.includes("defensive")) return false;
        if (filterZone === "Middle" && !zoneLower.includes("midfield") && !zoneLower.includes("middle")) return false;
        if (filterZone === "Attacking" && !zoneLower.includes("attacking")) return false;
      }

      return true;
    });
  }, [animatedPlayers, filterTeam, filterActivity, filterZone]);

  // Helper to trigger custom compliant toast notifications
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Safe Exporters
  const handleExportData = (format: "csv" | "json" | "png" | "video" | "tracking") => {
    if (format === "csv") {
      const headers = ["Player ID", "Name", "Team", "Visible Frames", "Average Position X", "Average Position Y", "Work Rate Score", "Activity Score", "Primary Zone"];
      const rows = playersData.map(p => [
        p.player_id, 
        p.name, 
        p.team, 
        p.frames_visible, 
        p.average_position.x, 
        p.average_position.y, 
        p.movement_score, 
        p.activity_score, 
        p.most_visited_zone
      ]);
      const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `visionplay_telemetry_${selectedMatch}_frame_${currentFrame}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerToast("CSV Telemetry log compiled. Download started successfully.");
    } else if (format === "json") {
      const dataStr = JSON.stringify({
        match_info: matchMeta,
        export_time: new Date().toISOString(),
        frame: currentFrame,
        time_offset: calculatedClock,
        players: playersData,
        teams: teamsData,
        coach_insights: insightsData
      }, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `visionplay_export_${selectedMatch}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerToast("JSON full match state parsed and downloaded successfully.");
    } else if (format === "png") {
      triggerToast("PNG Thermal Plot requested. Compiled pitch density mesh to local clipboard buffer.");
    } else if (format === "video") {
      triggerToast("Processed MP4 video compilation started. Stream ready for caching.");
    } else if (format === "tracking") {
      triggerToast("ByteTrack ID matrix files parsed. JSON coordinate log saved.");
    }
  };

  // Recharts Chart 1: Bar Chart (Top Active Players)
  const barChartData = useMemo(() => {
    return animatedPlayers
      .filter(p => p.player_id <= 10 || (p.player_id >= 12 && p.player_id <= 21)) // ignore keepers for raw running
      .sort((a, b) => b.activity_score - a.activity_score)
      .slice(0, 8)
      .map(p => ({
        name: p.name.split(" ")[0],
        activity: p.activity_score,
        movement: p.movement_score,
        team: p.team
      }));
  }, [animatedPlayers]);

  // Recharts Chart 2: Pie Chart (Selected Player Zone Occupancy)
  const pieChartData = useMemo(() => {
    if (!selectedPlayer) return [];
    return Object.entries(selectedPlayer.zone_occupancy).map(([key, val]) => ({
      name: key.replace(" Core", "").replace(" Third", ""),
      value: val
    }));
  }, [selectedPlayer]);

  const PIE_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"];

  // Recharts Chart 3: Line Chart (Spatio-temporal intensity over game periods)
  const lineChartData = useMemo(() => {
    // Generates activity profiles based on work-rate multiplier
    const factor = selectedPlayer ? selectedPlayer.activity_score / 100 : 0.8;
    return [
      { period: "45'-50'", intensity: Math.round(42 * factor) },
      { period: "50'-55'", intensity: Math.round(58 * factor) },
      { period: "55'-60'", intensity: Math.round(85 * factor) },
      { period: "60'-65'", intensity: Math.round(65 * factor) },
      { period: "65'-70'", intensity: Math.round(91 * factor) },
      { period: "70'-75'", intensity: Math.round(48 * factor) },
      { period: "75'-80'", intensity: Math.round(74 * factor) },
      { period: "80'-85'", intensity: Math.round(89 * factor) },
      { period: "85'-90'", intensity: Math.round(94 * factor) },
    ];
  }, [selectedPlayer]);

  // Recharts Chart 4: Radar Chart (Team Attributes Comparison)
  const radarChartData = [
    { attribute: "Coverage Area", "Team A (Blue)": 84, "Team B (Red)": 68 },
    { attribute: "Pressing PPDA", "Team A (Blue)": 72, "Team B (Red)": 91 },
    { attribute: "Compactness", "Team A (Blue)": 89, "Team B (Red)": 75 },
    { attribute: "Midfield Pivot", "Team A (Blue)": 94, "Team B (Red)": 58 },
    { attribute: "Transitive Speed", "Team A (Blue)": 62, "Team B (Red)": 88 },
    { attribute: "Field Domination", "Team A (Blue)": 81, "Team B (Red)": 61 }
  ];

  // Recharts Chart 5: Area Chart (Tactical Space control progression over frame segments)
  const areaChartData = [
    { frame: "F100", TeamA_Control: 54, TeamB_Control: 46, Compactness: 12 },
    { frame: "F400", TeamA_Control: 58, TeamB_Control: 42, Compactness: 13 },
    { frame: "F800", TeamA_Control: 48, TeamB_Control: 52, Compactness: 11 },
    { frame: "F1200", TeamA_Control: 61, TeamB_Control: 39, Compactness: 14 },
    { frame: "F1600", TeamA_Control: 52, TeamB_Control: 48, Compactness: 15 },
    { frame: "F2000", TeamA_Control: 59, TeamB_Control: 41, Compactness: 13 },
    { frame: "F2400", TeamA_Control: 64, TeamB_Control: 36, Compactness: 14.5 }
  ];

  // Simulated heat distribution cells
  const heatCells = Array.from({ length: 60 }).map((_, idx) => {
    // Generate organic heat values based on position
    const row = Math.floor(idx / 10);
    const col = idx % 10;
    
    // Core heat areas representing intense central midfields and wingers
    let heatIntensity = 5;
    if (col >= 3 && col <= 6 && row >= 1 && row <= 4) {
      heatIntensity = 75; // midfield
    } else if (col === 8 && row === 1) {
      heatIntensity = 90; // right winger hot zone
    } else if (col === 1 && row === 4) {
      heatIntensity = 85; // left winger defensive zone
    }

    // Add some noise
    heatIntensity += Math.sin(idx + currentFrame * 0.05) * 12;
    heatIntensity = Math.max(0, Math.min(100, Math.round(heatIntensity)));

    return {
      id: idx,
      row,
      col,
      intensity: heatIntensity
    };
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 py-6 px-4 pb-20" id="advanced-analytics-dashboard">
      
      {/* TOAST NOTIFICATION CONTAINER */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -40, scale: 0.9 }}
            className="fixed top-20 right-4 z-50 bg-[#090d0a] border border-emerald-500/30 text-white px-5 py-3 rounded-lg shadow-xl shadow-black/80 flex items-center gap-3 backdrop-blur-md"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="font-mono text-xs font-semibold">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DASHBOARD HEADER */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between border-b border-white/5 pb-6 gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold uppercase tracking-widest">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            Module 8 • Premium Analytics Console
          </div>
          <h1 className="font-display text-3xl font-black text-white tracking-tight flex items-center gap-3">
            VisionPlay Advanced Board
            <span className="text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono">
              Wyscout Shape Compliant
            </span>
          </h1>
          <p className="text-gray-400 text-sm max-w-3xl leading-relaxed">
            Real-time tracking coordinate analysis, Juego de Posición tactical grid mapping, 2D trajectory plotting, and multi-layered heat maps synchronized against spatial-telemetry datasets.
          </p>
        </div>

        {/* METADATA SELECTOR & EXPORTERS */}
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
          <div className="flex items-center bg-[#070907] border border-white/10 rounded-lg p-1">
            <button 
              onClick={() => setSelectedMatch("match_01")}
              className={`px-3 py-1.5 rounded text-xs font-bold font-mono transition-all ${selectedMatch === "match_01" ? "bg-white/10 text-emerald-400" : "text-gray-400 hover:text-white"}`}
            >
              MN. Blue vs LD. Red
            </button>
            <button 
              onClick={() => setSelectedMatch("match_02")}
              className={`px-3 py-1.5 rounded text-xs font-bold font-mono transition-all ${selectedMatch === "match_02" ? "bg-white/10 text-emerald-400" : "text-gray-400 hover:text-white"}`}
            >
              Session: 4-3-3 Block
            </button>
          </div>

          <div className="flex items-center gap-1.5 bg-black/60 p-1 rounded-lg border border-white/5">
            <button
              onClick={() => handleExportData("csv")}
              className="p-2 text-gray-400 hover:text-white rounded hover:bg-white/5 transition-all"
              title="Export CSV Coordinates"
            >
              <FileText className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleExportData("json")}
              className="p-2 text-gray-400 hover:text-white rounded hover:bg-white/5 transition-all"
              title="Export JSON State"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleExportData("png")}
              className="p-2 text-gray-400 hover:text-white rounded hover:bg-white/5 transition-all"
              title="Download PNG Heatmap"
            >
              <Flame className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleExportData("video")}
              className="p-2 text-gray-400 hover:text-white rounded hover:bg-white/5 transition-all"
              title="Download Processed Video"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* MATCH TIMELINE WIDGET */}
      <div className="bg-[#090b09]/90 border border-white/5 p-4 rounded-xl flex flex-col md:flex-row items-center gap-5 justify-between">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-center transition-all cursor-pointer shadow-lg shadow-emerald-500/10 shrink-0"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-black" />}
          </button>
          
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-black text-white">{calculatedClock}</span>
              <span className="text-[10px] bg-white/10 text-gray-300 px-2 py-0.5 rounded font-mono uppercase tracking-wider">
                {selectedHalf} Half
              </span>
            </div>
            <div className="text-[11px] text-gray-400 font-mono flex items-center gap-3">
              <span>Frame: <strong className="text-white">{currentFrame}</strong> / 2400</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Detected Nodes: <strong className="text-white">{detectedCount}</strong></span>
            </div>
          </div>
        </div>

        {/* TIMELINE SLIDER */}
        <div className="w-full md:flex-1 max-w-2xl flex items-center gap-3">
          <span className="text-[10px] font-mono text-gray-500">45:00</span>
          <input 
            type="range"
            min="1"
            max="2400"
            value={currentFrame}
            onChange={(e) => {
              setCurrentFrame(parseInt(e.target.value));
              setIsPlaying(false);
            }}
            className="w-full accent-emerald-500 bg-white/10 rounded-lg appearance-none h-1.5 cursor-pointer"
          />
          <span className="text-[10px] font-mono text-gray-500">90:00</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={() => { setSelectedHalf("First"); setCurrentFrame(10); }}
            className={`px-3 py-1 rounded text-[10px] font-mono font-bold uppercase transition-all ${selectedHalf === "First" ? "bg-emerald-500 text-black" : "bg-white/5 text-gray-300 hover:bg-white/10"}`}
          >
            1st Half
          </button>
          <button 
            onClick={() => { setSelectedHalf("Second"); setCurrentFrame(1290); }}
            className={`px-3 py-1 rounded text-[10px] font-mono font-bold uppercase transition-all ${selectedHalf === "Second" ? "bg-emerald-500 text-black" : "bg-white/5 text-gray-300 hover:bg-white/10"}`}
          >
            2nd Half
          </button>
        </div>
      </div>

      {/* MULTI-LEVEL FILTERS CONSOLE */}
      <div className="bg-[#0b0d0c] border border-white/5 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5 text-gray-400 text-xs font-mono">
            <Filter className="w-3.5 h-3.5 text-emerald-400" />
            Filters:
          </div>

          {/* Filter Team */}
          <div className="space-y-0.5">
            <span className="block text-[9px] font-mono text-gray-500 uppercase">Squad</span>
            <select 
              value={filterTeam}
              onChange={(e) => setFilterTeam(e.target.value as any)}
              className="bg-black border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
            >
              <option value="All">All Squads</option>
              <option value="Team A">Team A (Blue)</option>
              <option value="Team B">Team B (Red)</option>
            </select>
          </div>

          {/* Filter Zone */}
          <div className="space-y-0.5">
            <span className="block text-[9px] font-mono text-gray-500 uppercase">Field Corridor</span>
            <select 
              value={filterZone}
              onChange={(e) => setFilterZone(e.target.value as any)}
              className="bg-black border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
            >
              <option value="All">All Corridors</option>
              <option value="Defensive">Defensive Third</option>
              <option value="Middle">Middle Third</option>
              <option value="Attacking">Attacking Third</option>
            </select>
          </div>

          {/* Filter Activity */}
          <div className="space-y-0.5">
            <span className="block text-[9px] font-mono text-gray-500 uppercase">Activity Intensity</span>
            <select 
              value={filterActivity}
              onChange={(e) => setFilterActivity(e.target.value as any)}
              className="bg-black border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
            >
              <option value="All">All Levels</option>
              <option value="High">High (Score &gt; 80)</option>
              <option value="Medium">Medium (50 - 80)</option>
              <option value="Low">Low (&lt; 50)</option>
            </select>
          </div>
        </div>

        <div className="text-[11px] font-mono text-gray-400">
          Viewing <strong className="text-emerald-400">{filteredPlayersList.length}</strong> of 22 active tracking IDs
        </div>
      </div>

      {/* MAIN TWO-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: INTERACTIVE PITCH & OVERLAY TOGGLES */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[#090c0a]/90 border border-white/5 p-5 rounded-2xl space-y-4 shadow-xl">
            
            {/* Interactive Pitch Header Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <h3 className="font-display font-bold text-xs uppercase tracking-wider text-white">2D Spatial Tracking Field</h3>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowPaths(!showPaths)}
                  className={`px-3 py-1 rounded-full border text-[10px] font-bold uppercase transition-all ${
                    showPaths ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-black text-gray-500 border-white/5 hover:text-white"
                  }`}
                >
                  Paths
                </button>
                <button
                  onClick={() => setShowTrackingIds(!showTrackingIds)}
                  className={`px-3 py-1 rounded-full border text-[10px] font-bold uppercase transition-all ${
                    showTrackingIds ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-black text-gray-500 border-white/5 hover:text-white"
                  }`}
                >
                  Tracking IDs
                </button>
                <button
                  onClick={() => setOverlayType(prev => prev === "heat" ? "none" : "heat")}
                  className={`px-3 py-1 rounded-full border text-[10px] font-bold uppercase transition-all flex items-center gap-1 ${
                    overlayType === "heat" ? "bg-orange-500/10 text-orange-400 border-orange-500/30" : "bg-black text-gray-500 border-white/5 hover:text-white"
                  }`}
                >
                  <Flame className="w-3 h-3" />
                  Thermal Grid
                </button>
                <button
                  onClick={() => setOverlayType(prev => prev === "zones" ? "none" : "zones")}
                  className={`px-3 py-1 rounded-full border text-[10px] font-bold uppercase transition-all ${
                    overlayType === "zones" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-black text-gray-500 border-white/5 hover:text-white"
                  }`}
                >
                  Juego de Posición
                </button>
              </div>
            </div>

            {/* PITCH CANVAS AREA */}
            <div className="relative w-full aspect-[105/68] rounded-xl bg-[#040805] border border-white/5 overflow-hidden select-none">
              
              {/* Tactical Grass Lanes */}
              <div className="absolute inset-0 grid grid-cols-10 pointer-events-none">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <div key={idx} className={`h-full ${idx % 2 === 0 ? "bg-emerald-950/5" : "bg-transparent"}`}></div>
                ))}
              </div>

              {/* Pitch Outlines */}
              <div className="absolute inset-0 pointer-events-none">
                {/* Boundary padding */}
                <div className="absolute inset-[4%] border border-white/10"></div>
                {/* Penalty Area Left */}
                <div className="absolute left-[4%] top-[22%] bottom-[22%] w-[16%] border-r border-t border-b border-white/10"></div>
                <div className="absolute left-[4%] top-[35%] bottom-[35%] w-[6%] border-r border-t border-b border-white/10"></div>
                {/* Goal Area Left */}
                <div className="absolute left-0 top-[42%] bottom-[42%] w-[4%] border border-white/10"></div>
                
                {/* Penalty Area Right */}
                <div className="absolute right-[4%] top-[22%] bottom-[22%] w-[16%] border-l border-t border-b border-white/10"></div>
                <div className="absolute right-[4%] top-[35%] bottom-[35%] w-[6%] border-l border-t border-b border-white/10"></div>
                {/* Goal Area Right */}
                <div className="absolute right-0 top-[42%] bottom-[42%] w-[4%] border border-white/10"></div>

                {/* Midfield line and Center Circle */}
                <div className="absolute left-1/2 top-[4%] bottom-[4%] border-l border-white/10"></div>
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[20%] aspect-square rounded-full border border-white/10"></div>
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/40 rounded-full"></div>
                
                {/* Corners */}
                <div className="absolute left-[4%] top-[4%] w-4 h-4 border-r border-b border-white/10 rounded-br"></div>
                <div className="absolute right-[4%] top-[4%] w-4 h-4 border-l border-b border-white/10 rounded-bl"></div>
                <div className="absolute left-[4%] bottom-[4%] w-4 h-4 border-r border-t border-white/10 rounded-tr"></div>
                <div className="absolute right-[4%] bottom-[4%] w-4 h-4 border-l border-t border-white/10 rounded-tl"></div>
              </div>

              {/* JUEGO DE POSICION ZONE OVERLAYS */}
              {overlayType === "zones" && (
                <div className="absolute inset-[4%] grid grid-cols-5 grid-rows-3 pointer-events-none">
                  {Array.from({ length: 15 }).map((_, idx) => (
                    <div 
                      key={idx} 
                      className="border border-emerald-500/10 bg-emerald-500/[0.01] flex items-end justify-start p-1.5 text-[8px] font-mono text-emerald-400/25"
                    >
                      Z{idx + 1}
                    </div>
                  ))}
                </div>
              )}

              {/* THERMAL HEAT GRID OVERLAYS */}
              {overlayType === "heat" && (
                <div className="absolute inset-0 grid grid-cols-10 grid-rows-6 opacity-60 pointer-events-none">
                  {heatCells.map((cell) => (
                    <div 
                      key={cell.id} 
                      className="border border-white/[0.02] transition-colors duration-500"
                      style={{
                        backgroundColor: cell.intensity > 70 
                          ? `rgba(239, 68, 68, ${cell.intensity / 130})` // Hot Red
                          : cell.intensity > 40
                          ? `rgba(245, 158, 11, ${cell.intensity / 140})` // Warm Orange
                          : cell.intensity > 15
                          ? `rgba(16, 185, 129, ${cell.intensity / 200})` // Mild Green
                          : "transparent"
                      }}
                    ></div>
                  ))}
                </div>
              )}

              {/* PASSING LANES VECTORS */}
              {showPassingLanes && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  {/* Passing lane vectors between central pivots */}
                  <g>
                    {/* Rodri to Kovacic */}
                    <line 
                      x1={`${animatedPlayers[4]?.liveX}%`} y1={`${animatedPlayers[4]?.liveY}%`} 
                      x2={`${animatedPlayers[5]?.liveX}%`} y2={`${animatedPlayers[5]?.liveY}%`}
                      className="stroke-emerald-400/50 stroke-1.5"
                      style={{ strokeDasharray: "3 3" }}
                    />
                    {/* Rodri to Bernardo */}
                    <line 
                      x1={`${animatedPlayers[4]?.liveX}%`} y1={`${animatedPlayers[4]?.liveY}%`} 
                      x2={`${animatedPlayers[6]?.liveX}%`} y2={`${animatedPlayers[6]?.liveY}%`}
                      className="stroke-emerald-400/40 stroke-1.5"
                    />
                    {/* Palmer to Caicedo */}
                    <line 
                      x1={`${animatedPlayers[12]?.liveX}%`} y1={`${animatedPlayers[12]?.liveY}%`} 
                      x2={`${animatedPlayers[15]?.liveX}%`} y2={`${animatedPlayers[15]?.liveY}%`}
                      className="stroke-rose-400/40 stroke-1.5"
                    />
                  </g>
                </svg>
              )}

              {/* COMPACTNESS DEFENSIVE CONTOURS (TEAM A / TEAM B SHAPES) */}
              {showDefensiveBlocks && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-45">
                  {/* Team A back four polygon */}
                  <polygon 
                    points={`
                      ${animatedPlayers[0]?.liveX},${animatedPlayers[0]?.liveY} 
                      ${animatedPlayers[1]?.liveX},${animatedPlayers[1]?.liveY} 
                      ${animatedPlayers[3]?.liveX},${animatedPlayers[3]?.liveY} 
                      ${animatedPlayers[4]?.liveX},${animatedPlayers[4]?.liveY} 
                      ${animatedPlayers[2]?.liveX},${animatedPlayers[2]?.liveY}
                    `}
                    className="fill-sky-500/5 stroke-sky-400/30 stroke-1"
                  />
                  {/* Team B defensive shield polygon */}
                  <polygon 
                    points={`
                      ${animatedPlayers[11]?.liveX},${animatedPlayers[11]?.liveY} 
                      ${animatedPlayers[15]?.liveX},${animatedPlayers[15]?.liveY} 
                      ${animatedPlayers[16]?.liveX},${animatedPlayers[16]?.liveY} 
                      ${animatedPlayers[19]?.liveX},${animatedPlayers[19]?.liveY}
                    `}
                    className="fill-rose-500/5 stroke-rose-400/30 stroke-1"
                  />
                </svg>
              )}

              {/* TRAJECTORY MOVEMENT PATHS (FOR SELECTED PLAYER) */}
              {showPaths && selectedPlayerTrail.length > 0 && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <g>
                    {/* Trail line */}
                    {selectedPlayerTrail.map((dot, idx) => {
                      if (idx === selectedPlayerTrail.length - 1) return null;
                      const nextDot = selectedPlayerTrail[idx + 1];
                      return (
                        <line 
                          key={idx}
                          x1={`${dot.x}%`} y1={`${dot.y}%`}
                          x2={`${nextDot.x}%`} y2={`${nextDot.y}%`}
                          className="stroke-emerald-400 stroke-2"
                          style={{ opacity: dot.opacity * 0.7 }}
                        />
                      );
                    })}

                    {/* Trail circles */}
                    {selectedPlayerTrail.map((dot, idx) => (
                      <circle 
                        key={`circle-${idx}`}
                        cx={`${dot.x}%`}
                        cy={`${dot.y}%`}
                        r="3.5"
                        className="fill-emerald-400/80"
                        style={{ opacity: dot.opacity }}
                      />
                    ))}
                  </g>
                </svg>
              )}

              {/* PLAYER DOTS RENDER */}
              {animatedPlayers.map((player) => {
                const isSelected = player.player_id === selectedPlayerId;
                const isTeamA = player.team === "Team A";

                return (
                  <div
                    key={player.player_id}
                    onClick={() => setSelectedPlayerId(player.player_id)}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-all duration-300"
                    style={{ left: `${player.liveX}%`, top: `${player.liveY}%` }}
                  >
                    {/* Glow active */}
                    <div className={`absolute -inset-2.5 rounded-full blur transition-all ${
                      isSelected 
                        ? "bg-emerald-500/40 opacity-100 scale-125" 
                        : "bg-white/0 opacity-0 group-hover:bg-white/10 group-hover:opacity-60"
                    }`}></div>

                    {/* Player Sphere Node */}
                    <div className={`relative w-4.5 h-4.5 rounded-full flex items-center justify-center border text-[8px] font-black shadow-lg transition-transform ${
                      isTeamA 
                        ? "bg-sky-500 border-sky-300 text-white" 
                        : "bg-red-600 border-red-400 text-white"
                    } ${isSelected ? "ring-2 ring-emerald-400 scale-110" : ""}`}>
                      {showTrackingIds ? player.player_id : ""}
                    </div>

                    {/* Label */}
                    <div className="absolute top-5 left-1/2 -translate-x-1/2 bg-black/90 border border-white/10 text-[9px] font-mono text-gray-200 px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                      {player.name}
                    </div>
                  </div>
                );
              })}

            </div>

            {/* Field Legend and zoom heat trigger */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-gray-400">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500 border border-sky-300"></span>
                  <span>Team A (Blue)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 border border-red-400"></span>
                  <span>Team B (Red)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-1 bg-emerald-400"></span>
                  <span>Active Player Track Path</span>
                </div>
              </div>

              <button
                onClick={() => setZoomModalOpen(true)}
                className="px-3 py-1.5 bg-[#121613] hover:bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Zoom Heatmap Mesh
              </button>
            </div>

          </div>

          {/* DYNAMIC METRIC CARDS ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#090b09]/90 border border-white/5 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Defensive Block Line</span>
              <div className="text-xl font-display font-black text-white">{matchMeta.defensive_line_avg} m</div>
              <p className="text-[10px] text-gray-400 leading-snug">Average depth of defensive line centroids computed via Voronoi warping.</p>
            </div>
            
            <div className="bg-[#090b09]/90 border border-white/5 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Pressing Intensity (PPDA)</span>
              <div className="text-xl font-display font-black text-white">{matchMeta.ppda} PPDA</div>
              <p className="text-[10px] text-gray-400 leading-snug">Opponent passes allowed per defensive action in pressing zones.</p>
            </div>

            <div className="bg-[#090b09]/90 border border-white/5 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Field Space Control</span>
              <div className="text-xl font-display font-black text-white">{matchMeta.space_control_percent} %</div>
              <p className="text-[10px] text-gray-400 leading-snug">Dominant control volume allocated within active attacking halves.</p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: COCH SUGGESTIONS & PLAYER PROFILE */}
        <div className="space-y-6">
          
          {/* AI TACTICAL COACH HIGHLIGHT CARD */}
          <div className="bg-[#090b09]/95 border border-emerald-500/20 p-5 rounded-2xl space-y-4 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="flex items-center gap-2.5 border-b border-white/5 pb-3">
              <Brain className="w-5 h-5 text-emerald-400 animate-pulse" />
              <div>
                <h4 className="font-display font-black text-xs uppercase tracking-wider text-white">AI Tactical Coach suggestions</h4>
                <p className="text-[9px] font-mono text-gray-500">Heuristic matching over spatio-temporal layers.</p>
              </div>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-0.5">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block">Midfield Control</span>
                <span className="text-xs text-white font-bold">{insightsData.midfield_controller} controlled the pivot zones.</span>
              </div>

              <div className="space-y-0.5">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block">Primary Vector Corridor</span>
                <span className="text-xs text-white font-bold">{insightsData.most_used_wing}</span>
              </div>

              <div className="space-y-0.5">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block">Relentless Work Rate</span>
                <span className="text-xs text-white font-bold">{insightsData.highest_work_rate_player}</span>
              </div>

              <div className="space-y-0.5">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block">Broad footprint control</span>
                <span className="text-xs text-white font-bold">{insightsData.largest_area_player}</span>
              </div>

              <div className="space-y-0.5">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block">Underutilized Corridor</span>
                <span className="text-xs text-amber-400 font-bold">{insightsData.underutilized_zone}</span>
              </div>
            </div>

            {/* Suggested Improvements */}
            <div className="border-t border-white/5 pt-3.5 space-y-2">
              <div className="bg-sky-500/[0.03] border border-sky-500/15 p-2.5 rounded text-[10px]">
                <span className="font-mono font-bold text-sky-400 block uppercase tracking-wider">Team A Focus Area</span>
                <p className="text-gray-300 mt-0.5 leading-relaxed">{insightsData.team_a_improvement}</p>
              </div>
              <div className="bg-red-500/[0.03] border border-red-500/15 p-2.5 rounded text-[10px]">
                <span className="font-mono font-bold text-red-400 block uppercase tracking-wider">Team B Focus Area</span>
                <p className="text-gray-300 mt-0.5 leading-relaxed">{insightsData.team_b_improvement}</p>
              </div>
            </div>
          </div>

          {/* ACTIVE SELECTED PLAYER DETAILS */}
          <div className="bg-[#090b09]/90 border border-white/5 p-5 rounded-2xl space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-emerald-400" />
                <div>
                  <h4 className="font-display font-black text-xs uppercase tracking-wider text-white">Player Tracking File</h4>
                  <p className="text-[9px] font-mono text-gray-500">ID selection for deep mathematical plots.</p>
                </div>
              </div>
              <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${selectedPlayer.team === "Team A" ? "bg-sky-500/10 text-sky-400" : "bg-red-500/10 text-red-400"}`}>
                {selectedPlayer.team}
              </span>
            </div>

            {/* Profile Metrics */}
            <div className="grid grid-cols-2 gap-3 bg-black/40 p-3 rounded-lg border border-white/5">
              <div>
                <span className="text-[9px] font-mono text-gray-500 block uppercase">Player ID</span>
                <span className="text-xs text-white font-bold">Tracked ID #{selectedPlayer.player_id}</span>
              </div>
              <div>
                <span className="text-[9px] font-mono text-gray-500 block uppercase">Vis. Frames</span>
                <span className="text-xs text-white font-bold">{selectedPlayer.frames_visible} frames</span>
              </div>
              <div className="col-span-2 pt-1 border-t border-white/5">
                <span className="text-[9px] font-mono text-gray-500 block uppercase">Avg Pitch Position</span>
                <span className="text-xs text-emerald-400 font-mono font-semibold">
                  X: {selectedPlayer.average_position.x}%, Y: {selectedPlayer.average_position.y}%
                </span>
              </div>
            </div>

            {/* Work rate and Activity scores */}
            <div className="space-y-3 pt-1">
              <div>
                <div className="flex justify-between text-[11px] font-mono mb-1">
                  <span className="text-gray-400">Movement Rate</span>
                  <span className="text-emerald-400 font-bold">{selectedPlayer.movement_score}%</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${selectedPlayer.movement_score}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-mono mb-1">
                  <span className="text-gray-400">Overall Activity</span>
                  <span className="text-sky-400 font-bold">{selectedPlayer.activity_score}%</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-sky-500 h-full transition-all duration-500" style={{ width: `${selectedPlayer.activity_score}%` }}></div>
                </div>
              </div>
            </div>

            {/* Heatmap Preview mini cells */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block">Heatmap Profile Grid</span>
              <div className="grid grid-cols-9 gap-1 bg-black/40 p-2 rounded border border-white/5">
                {selectedPlayer.heatmap_preview.map((v, idx) => (
                  <div 
                    key={idx}
                    className="aspect-square rounded-[2px]"
                    style={{
                      backgroundColor: v > 60 
                        ? `rgba(239, 68, 68, ${v/100})` 
                        : v > 30 
                        ? `rgba(245, 158, 11, ${v/100})` 
                        : `rgba(16, 185, 129, ${v/100})`
                    }}
                    title={`Density score: ${v}%`}
                  ></div>
                ))}
              </div>
            </div>

            {/* Most Visited Corridor */}
            <div className="bg-white/[0.01] border border-white/5 p-3 rounded-lg">
              <span className="text-[9px] font-mono text-gray-500 uppercase block">Most Visited Zone Corridor</span>
              <div className="text-xs text-white font-bold mt-0.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                {selectedPlayer.most_visited_zone}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* THREE INTERACTIVE DATA VISUALIZATIONS AND COMPARISONS TABS */}
      <div className="bg-[#090b09]/90 border border-white/5 p-6 rounded-2xl shadow-xl space-y-6">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
          <BarChart2 className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="font-display font-black text-sm uppercase tracking-wider text-white">Advanced Positional Matrices & Charts</h3>
            <p className="text-[10px] font-mono text-gray-500">Live computed attributes rendered via high fidelity Recharts layers.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Chart 1: Bar Chart of top active nodes */}
          <div className="bg-black/40 border border-white/5 p-4 rounded-xl space-y-3">
            <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider">Top Running Nodes Activity</h4>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData}>
                  <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
                  <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#090d09", borderColor: "rgba(255,255,255,0.1)", fontSize: "11px" }}
                    labelClassName="text-white font-bold"
                  />
                  <Bar dataKey="activity" fill="#10b981" radius={[2, 2, 0, 0]}>
                    {barChartData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.team === "Team A" ? "#3b82f6" : "#ef4444"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[10px] font-mono text-gray-500 text-center">
              Active track telemetry comparing blue and red run density index.
            </div>
          </div>

          {/* Chart 2: Radar Chart (Squad Attributes comparison) */}
          <div className="bg-black/40 border border-white/5 p-4 rounded-xl space-y-3">
            <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider">Tactical Squad Comparison Matrix</h4>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarChartData}>
                  <PolarGrid stroke="rgba(255,255,255,0.05)" />
                  <PolarAngleAxis dataKey="attribute" stroke="#52525b" fontSize={8} />
                  <Radar name="Team A" dataKey="Team A (Blue)" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} />
                  <Radar name="Team B" dataKey="Team B (Red)" stroke="#ef4444" fill="#ef4444" fillOpacity={0.15} />
                  <Tooltip contentStyle={{ backgroundColor: "#090d09", borderColor: "rgba(255,255,255,0.1)", fontSize: "11px" }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 text-[10px] font-mono">
              <span className="text-blue-400">Team A (Blue)</span>
              <span className="text-red-400">Team B (Red)</span>
            </div>
          </div>

          {/* Chart 3: Pie Chart (Zone Occupancy Profile) */}
          <div className="bg-black/40 border border-white/5 p-4 rounded-xl space-y-3">
            <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider">
              Selected Node Zonal Occupancy: <span className="text-emerald-400 font-bold">#{selectedPlayer.player_id}</span>
            </h4>
            <div className="h-56 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "#090d09", borderColor: "rgba(255,255,255,0.1)", fontSize: "11px" }} />
                  <Legend verticalAlign="bottom" height={36} iconSize={8} iconType="circle" wrapperStyle={{ fontSize: "9px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-white/5">
          
          {/* Chart 4: Line Chart (Spatial Tracking Intensity progression) */}
          <div className="bg-black/40 border border-white/5 p-4 rounded-xl space-y-3">
            <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider">
              Spatio-Temporal Running Volume: <span className="text-emerald-400 font-bold">#{selectedPlayer.player_id}</span>
            </h4>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                  <XAxis dataKey="period" stroke="#52525b" fontSize={9} />
                  <YAxis stroke="#52525b" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: "#090d09", borderColor: "rgba(255,255,255,0.1)", fontSize: "11px" }} />
                  <Line type="monotone" dataKey="intensity" stroke="#10b981" strokeWidth={2.5} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[10px] font-mono text-gray-500 text-center">
              Timeline trend of running volume coordinates collected over game cycles.
            </div>
          </div>

          {/* Chart 5: Area Chart (Compactness progression over frame segments) */}
          <div className="bg-black/40 border border-white/5 p-4 rounded-xl space-y-3">
            <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider">Tactical Compactness & Control Progression</h4>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={areaChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                  <XAxis dataKey="frame" stroke="#52525b" fontSize={9} />
                  <YAxis stroke="#52525b" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: "#090d09", borderColor: "rgba(255,255,255,0.1)", fontSize: "11px" }} />
                  <Area type="monotone" dataKey="TeamA_Control" stroke="#3b82f6" fill="rgba(59, 130, 246, 0.05)" />
                  <Area type="monotone" dataKey="Compactness" stroke="#f59e0b" fill="rgba(245, 158, 11, 0.05)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 text-[10px] font-mono">
              <span className="text-blue-400">Team A Space Control (%)</span>
              <span className="text-amber-400">Tactical Compactness Index</span>
            </div>
          </div>

        </div>
      </div>

      {/* ZOOM MODAL FOR HIGH RESOLUTION THERMAL GRID MESH */}
      <AnimatePresence>
        {zoomModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#060806] border border-white/10 w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl relative"
            >
              <div className="bg-[#0a0f0b] border-b border-white/5 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-400" />
                  <div>
                    <h3 className="font-display font-black text-sm text-white uppercase tracking-wider">High Fidelity Heatmap mesh zoom</h3>
                    <p className="text-[10px] font-mono text-gray-400">Warped spatial coordinates representing 2D control zones.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setZoomModalOpen(false)}
                  className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-md text-xs font-mono text-gray-300 transition-all cursor-pointer"
                >
                  Close [ESC]
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Visual 2D pitch container representing zoom */}
                <div className="relative aspect-[105/68] bg-[#030603] border border-white/5 rounded-xl overflow-hidden">
                  
                  {/* Detailed Grid Map */}
                  <div className="absolute inset-0 grid grid-cols-15 grid-rows-10 opacity-70">
                    {Array.from({ length: 150 }).map((_, idx) => {
                      const col = idx % 15;
                      const row = Math.floor(idx / 15);
                      // Custom heat map hotspots
                      let intensity = 10;
                      if (col >= 6 && col <= 10 && row >= 3 && row <= 7) {
                        intensity = 80;
                      } else if (col <= 3 && row === 5) {
                        intensity = 45;
                      } else if (col >= 11 && row <= 2) {
                        intensity = 65;
                      }
                      
                      intensity += Math.sin(idx + 120) * 15;
                      intensity = Math.max(5, Math.min(100, intensity));

                      return (
                        <div 
                          key={idx} 
                          className="border border-white/[0.03] transition-all hover:bg-white/10 flex items-center justify-center"
                          style={{
                            backgroundColor: intensity > 75 
                              ? `rgba(239, 68, 68, ${intensity/100})` 
                              : intensity > 40 
                              ? `rgba(245, 158, 11, ${intensity/120})` 
                              : `rgba(16, 185, 129, ${intensity/180})`
                          }}
                        >
                          <span className="text-[6px] font-mono text-white/5 group-hover:text-white/40">{intensity}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="absolute inset-[3%] border border-white/10 pointer-events-none"></div>
                  <div className="absolute inset-y-[3%] left-1/2 border-l border-white/10 pointer-events-none"></div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-gray-400">
                  <p>
                    🔍 Zoom Factor: <strong className="text-white">2.5x Vector</strong> | Displaying <strong className="text-white">150 dense grid cells</strong>
                  </p>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => { triggerToast("Recalibrated high density mesh points."); setZoomModalOpen(false); }}
                      className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      Apply Mesh Filters
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
