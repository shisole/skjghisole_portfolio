# GUI Mode Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a landing page with Terminal/GUI mode choice, and a bento grid GUI portfolio for non-technical visitors.

**Architecture:** Extend the existing phase-based state machine in `page.tsx` with new phases (`landing`, `fading-to-gui`, `gui`, `fading-from-gui`). The 3D MacBook scene renders as backdrop during landing. Two new components: `LandingOverlay` (mode picker) and `GUIPortfolio` (bento grid). Both modes read from the shared `filesystem.ts` data.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS 4, Three.js/R3F (existing), CSS Grid for bento layout.

---

### Task 1: Update Phase System in page.tsx

**Files:**
- Modify: `src/app/page.tsx`

**Step 1: Add new phase types and imports**

Update the `Phase` type and add the `LandingOverlay` and `GUIPortfolio` imports:

```tsx
import LandingOverlay from "@/components/LandingOverlay";
import GUIPortfolio from "@/components/GUIPortfolio";

type Phase =
  | "landing"       // Initial — 3D scene backdrop with mode picker overlay
  | "zooming-in"    // Camera animates toward screen (terminal path)
  | "fading-in"     // Cross-fade scene → terminal
  | "terminal"      // Terminal fully visible
  | "fading-out"    // Cross-fade terminal → scene
  | "zooming-out"   // Camera animates back to wide shot
  | "fading-to-gui" // Cross-fade scene → GUI
  | "gui"           // GUI bento grid fully visible
  | "fading-from-gui"; // Cross-fade GUI → scene (back to landing)
```

**Step 2: Update initial phase and callbacks**

Change initial phase from `"scene"` to `"landing"`:

```tsx
const [phase, setPhase] = useState<Phase>("landing");
```

Update `handleAnimationComplete` — when zoom-in completes, fade to terminal. When zoom-out completes, go back to landing:

```tsx
const handleAnimationComplete = useCallback(() => {
  if (phase === "zooming-in") {
    setPhase("fading-in");
  } else if (phase === "zooming-out") {
    setPhase("landing");
  }
}, [phase]);
```

Add new callbacks for landing mode selection:

```tsx
const handleSelectTerminal = useCallback(() => {
  setPhase("zooming-in");
}, []);

const handleSelectGUI = useCallback(() => {
  setPhase("fading-to-gui");
}, []);

const handleGUIBack = useCallback(() => {
  setPhase("fading-from-gui");
}, []);
```

**Step 3: Update fade timers**

Extend the existing `useEffect` for fade timers to handle GUI transitions:

```tsx
useEffect(() => {
  if (phase === "fading-in") {
    const timeout = setTimeout(() => setPhase("terminal"), 700);
    return () => clearTimeout(timeout);
  }
  if (phase === "fading-out") {
    const timeout = setTimeout(() => setPhase("zooming-out"), 700);
    return () => clearTimeout(timeout);
  }
  if (phase === "fading-to-gui") {
    const timeout = setTimeout(() => setPhase("gui"), 700);
    return () => clearTimeout(timeout);
  }
  if (phase === "fading-from-gui") {
    const timeout = setTimeout(() => setPhase("landing"), 700);
    return () => clearTimeout(timeout);
  }
}, [phase]);
```

**Step 4: Update visibility logic and JSX**

Update the derived state and render:

```tsx
// Animation direction: only zoom for terminal path
const animationDirection =
  phase === "zooming-in"
    ? "in"
    : phase === "zooming-out"
      ? "out"
      : "idle";

// Scene visible during landing and terminal transitions (not during GUI)
const sceneVisible = phase === "landing" || phase === "zooming-in" || phase === "zooming-out" || phase === "fading-out";

// Terminal visible during its phases
const terminalVisible =
  phase === "fading-in" || phase === "terminal" || phase === "fading-out";

// Landing overlay visible only during landing
const landingVisible = phase === "landing";

// GUI visible during its phases
const guiVisible =
  phase === "fading-to-gui" || phase === "gui" || phase === "fading-from-gui";

return (
  <main className="h-screen w-screen bg-black relative">
    {/* 3D Scene */}
    <div
      className={`absolute inset-0 transition-opacity duration-700 ${
        sceneVisible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <Scene
        animationDirection={animationDirection}
        onAnimationComplete={handleAnimationComplete}
        onScreenClick={() => {}}
      />
    </div>

    {/* Landing overlay */}
    {landingVisible && (
      <div className="absolute inset-0">
        <LandingOverlay
          onSelectTerminal={handleSelectTerminal}
          onSelectGUI={handleSelectGUI}
        />
      </div>
    )}

    {/* Terminal */}
    {terminalVisible && (
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          phase === "terminal" ? "opacity-100" : "opacity-0"
        }`}
      >
        <Terminal onClose={handleClose} />
      </div>
    )}

    {/* GUI Portfolio */}
    {guiVisible && (
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          phase === "gui" ? "opacity-100" : "opacity-0"
        }`}
      >
        <GUIPortfolio onBack={handleGUIBack} />
      </div>
    )}
  </main>
);
```

**Step 5: Verify**

Run: `pnpm dev`
Expected: Page loads showing the 3D MacBook at wide shot. No terminal auto-loads. Console has no errors. (Landing overlay and GUI components will be created in next tasks.)

**Step 6: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: extend phase system for landing/GUI modes"
```

---

### Task 2: Create LandingOverlay Component

**Files:**
- Create: `src/components/LandingOverlay.tsx`

**Step 1: Create the component**

```tsx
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
```

**Step 2: Verify**

Run: `pnpm dev`
Expected: Landing page shows the 3D MacBook in background with "Stephen Karl Hisole" title and two glassmorphic cards ("Terminal" and "Visual"). Clicking "Terminal" zooms into the MacBook and opens the terminal. Cards have hover effects.

**Step 3: Commit**

```bash
git add src/components/LandingOverlay.tsx
git commit -m "feat: add landing overlay with terminal/GUI mode selection"
```

---

### Task 3: Create GUIPortfolio Bento Grid Component

**Files:**
- Create: `src/components/GUIPortfolio.tsx`

This is the largest task. The component reads from `filesystem.ts` and renders a bento grid with all portfolio content.

**Step 1: Create the component with bento grid layout**

Create `src/components/GUIPortfolio.tsx` with a bento grid that pulls data from `filesystem.ts`. The component should have:

- A back button (top-left) that calls `onBack`
- Header with name
- Bento grid using CSS grid with cards for:
  - About Me (spans 2 columns, row 1)
  - Skills (1 column, row 1)
  - 5 Project cards (individual cards)
  - Work Experience (spans 2 columns, timeline style)
  - Contact (1 column with links)
- Dark theme consistent with terminal aesthetic
- All content parsed from `fileSystem` in `filesystem.ts`

Key implementation details:
- Import `{ fileSystem, FSNode }` from `@/lib/filesystem`
- Helper function to find a node by name in the filesystem tree
- Parse markdown-style content (headers with `#`, bullet points with `-`, links)
- Scrollable container since content exceeds viewport

**Step 2: Verify**

Run: `pnpm dev`
Expected: Click "Visual" on landing page → scene fades out → bento grid appears with all portfolio content. Back button returns to landing with 3D scene. All project links work. Layout is visually balanced.

**Step 3: Commit**

```bash
git add src/components/GUIPortfolio.tsx
git commit -m "feat: add bento grid GUI portfolio for non-technical visitors"
```

---

### Task 4: Polish and Scene Integration

**Files:**
- Modify: `src/components/Scene.tsx` (minor)
- Modify: `src/app/page.tsx` (if needed)

**Step 1: Update Scene to hide "click to interact" during landing**

In `Scene.tsx`, the `MacbookModel` currently shows "Click here to interact" when `showClickMessage` is true (when `animationDirection === "idle"`). During landing, the animation direction is "idle" but we don't want the click message — the overlay handles interaction instead.

The simplest fix: pass a new prop `showClickMessage` from `page.tsx` that's only true during the old `idle` phase (which no longer exists in our new flow — landing replaces it). So `showClickMessage` should be `false` during landing.

In `page.tsx`, update the Scene props:

```tsx
<Scene
  animationDirection={animationDirection}
  onAnimationComplete={handleAnimationComplete}
  onScreenClick={() => {}}
  showClickMessage={false}
/>
```

Wait — looking at Scene.tsx, `showClickMessage` is derived inside Scene from `animationDirection === "idle"`. We need to either:
a) Pass it explicitly as a prop, or
b) Accept that during landing, the MacBook screen shows "click to interact" (which is actually fine since the overlay is on top)

Option (b) is simpler — the landing overlay covers the screen anyway. But to be clean, add a `showClickMessage` prop to Scene.

In `Scene.tsx`, update the `SceneProps` interface and `MacbookModel` usage:

```tsx
interface SceneProps {
  animationDirection: "in" | "out" | "idle";
  onAnimationComplete: () => void;
  onScreenClick?: () => void;
  showClickMessage?: boolean;
}

export default function Scene({
  animationDirection,
  onAnimationComplete,
  onScreenClick,
  showClickMessage = animationDirection === "idle",
}: SceneProps) {
  // ... pass showClickMessage to MacbookModel
}
```

In `page.tsx`, pass `showClickMessage={false}` during landing to hide the screen text since the overlay handles it.

**Step 2: Visual verification**

Run: `pnpm dev`
Expected: Full flow works:
1. Landing: 3D MacBook backdrop (no "click to interact") + overlay with two cards
2. Terminal path: zoom in → terminal → close → zoom out → back to landing
3. GUI path: fade out scene → bento grid → back → fade in scene → landing
4. All transitions smooth (700ms fades)

**Step 3: Commit**

```bash
git add src/components/Scene.tsx src/app/page.tsx
git commit -m "feat: polish scene integration for landing/GUI transitions"
```

---

### Task 5: Final Verification

**Step 1: Full flow testing**

Run: `pnpm dev` and verify:
- [ ] Page loads with 3D MacBook + landing overlay
- [ ] Terminal card → zooms into MacBook → terminal works
- [ ] Terminal close button → zooms out → landing
- [ ] Visual card → scene fades → bento grid loads
- [ ] Bento grid shows: About, Projects (5), Work (3), Skills, Contact
- [ ] Project links open in new tab
- [ ] Back button → bento fades → landing with 3D scene
- [ ] No console errors
- [ ] Mobile still shows MobileMessage fallback

**Step 2: Build check**

Run: `pnpm build`
Expected: Build succeeds with no errors.

**Step 3: Commit (if any fixes needed)**

```bash
git add -A
git commit -m "fix: address any issues found in final verification"
```
