interface GUIPortfolioProps {
  onBack: () => void;
}

export default function GUIPortfolio({ onBack }: GUIPortfolioProps) {
  return (
    <div className="flex items-center justify-center h-full w-full">
      <div className="text-white">
        <p>GUI Portfolio (placeholder)</p>
        <button onClick={onBack} className="mt-4 underline">
          Back
        </button>
      </div>
    </div>
  );
}
