interface LandingOverlayProps {
  onSelectTerminal: () => void;
  onSelectGUI: () => void;
}

export default function LandingOverlay({
  onSelectTerminal,
  onSelectGUI,
}: LandingOverlayProps) {
  return (
    <div className="flex items-center justify-center h-full w-full">
      <div className="flex gap-8">
        <button onClick={onSelectTerminal} className="text-white">
          Terminal Mode
        </button>
        <button onClick={onSelectGUI} className="text-white">
          GUI Mode
        </button>
      </div>
    </div>
  );
}
