"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

// Holds the moving drawing and the button that stops it. The movement itself is
// CSS (globals.css); "data-paused" freezes everything inside.
export function DrawingStage({ pauseLabel, continueLabel, children }) {
  const [paused, setPaused] = useState(false);
  const label = paused ? continueLabel : pauseLabel;

  return (
    <div data-paused={paused} className="drawing-stage relative">
      {children}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={label}
        title={label}
        className="absolute bottom-0 left-0 flex size-8 items-center justify-center rounded-full border bg-card text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:hidden"
      >
        {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
      </button>
    </div>
  );
}
