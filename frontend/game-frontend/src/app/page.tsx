import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Effect */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[128px] animate-pulse" style={{ animationDelay: '1.5s' }}></div>
      </div>

      <div className="absolute top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      <main className="relative z-10 flex flex-col items-center text-center px-4 max-w-4xl">
        <div className="mb-6 px-4 py-1 glass-panel text-xs font-mono text-accent tracking-widest uppercase animate-bounce">
          System Online: Patch v1.0.4 Ready
        </div>

        <h1 className="text-7xl md:text-8xl font-black mb-6 tracking-tighter">
          <span className="text-foreground">GAMES</span><br />
          <span className="text-gradient">HUB</span>
        </h1>

        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
          The ultimate real-time strategy platform. Command fleets, capture stellar nodes, and dominate the sector using AI-enhanced tactical simulations.
        </p>

        <div className="flex flex-col sm:flex-row gap-6">
          <Link
            href="/login"
            className="neon-border bg-primary px-10 py-4 rounded-xl text-white font-bold text-lg hover:scale-105 transition-all shadow-xl shadow-primary/40 animate-glow"
          >
            Launch Terminal
          </Link>
          <Link
            href="/register"
            className="glass-panel px-10 py-4 rounded-xl text-foreground font-bold text-lg hover:bg-white/10 transition-all border border-white/10"
          >
            Join the Fleet
          </Link>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
          {[
            { title: "Real-Time Combat", desc: "Low-latency SignalR synchronization for seamless multiplayer.", icon: "⚡" },
            { title: "AI Tactics", desc: "Strategy recommendations powered by high-performance Python analytics.", icon: "🧠" },
            { title: "Territory Control", desc: "Dynamic node system with resource growth and fleet management.", icon: "🌌" }
          ].map((feature, idx) => (
            <div key={idx} className="glass-panel p-6 text-left hover:border-accent/40 transition-colors group">
              <div className="text-3xl mb-4 group-hover:scale-125 transition-transform inline-block">{feature.icon}</div>
              <h3 className="text-lg font-bold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-500">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="absolute bottom-8 text-gray-500 text-xs font-mono uppercase tracking-widest">
        &copy; 2026 SMSGP • Advanced Agentic Coding Project
      </footer>
    </div>
  );
}

