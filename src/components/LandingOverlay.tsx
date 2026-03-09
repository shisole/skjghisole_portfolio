"use client";

interface LandingOverlayProps {
  onSelectTerminal: () => void;
  onSelectGUI: () => void;
}

export default function LandingOverlay({
  onSelectTerminal,
  onSelectGUI,
}: LandingOverlayProps) {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center relative z-10">
      {/* Title */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-white mb-3 tracking-tight">
          Stephen Karl Hisole
        </h1>
        <p className="text-lg text-gray-400">
          Senior Software Engineer
        </p>
      </div>

      {/* Mode selection cards */}
      <div className="flex gap-6">
        {/* Terminal card */}
        <button
          onClick={onSelectTerminal}
          className="group w-64 p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 hover:border-green-400/30 transition-all duration-300 text-left cursor-pointer"
        >
          <div className="text-3xl mb-4">
            &gt;_
          </div>
          <h2 className="text-white text-lg font-semibold mb-2">
            Terminal
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            For the tech-savvy. Navigate my portfolio through a command-line interface.
          </p>
        </button>

        {/* GUI card */}
        <button
          onClick={onSelectGUI}
          className="group w-64 p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 hover:border-green-400/30 transition-all duration-300 text-left cursor-pointer"
        >
          <div className="text-3xl mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="4" rx="1" />
              <rect x="3" y="14" width="7" height="4" rx="1" />
              <rect x="14" y="11" width="7" height="7" rx="1" />
            </svg>
          </div>
          <h2 className="text-white text-lg font-semibold mb-2">
            Visual
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            For everyone. Browse my work through a clean visual interface.
          </p>
        </button>
      </div>
    </div>
  );
}
