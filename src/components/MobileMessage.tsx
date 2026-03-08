export default function MobileMessage() {
  return (
    <div className="h-screen w-screen bg-black flex flex-col items-center justify-center p-8 text-center">
      <p className="text-white text-lg mb-6">
        This portfolio is best experienced on desktop.
      </p>
      <div className="flex gap-6 text-green-400">
        <a
          href="https://linkedin.com/in/skjghisole"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-green-300 hover:underline transition-colors"
        >
          LinkedIn
        </a>
        <span className="text-gray-600">|</span>
        <a
          href="https://github.com/shisole"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-green-300 hover:underline transition-colors"
        >
          GitHub
        </a>
        <span className="text-gray-600">|</span>
        <a
          href="mailto:skjghisole@yahoo.com"
          className="hover:text-green-300 hover:underline transition-colors"
        >
          Email
        </a>
      </div>
    </div>
  );
}
