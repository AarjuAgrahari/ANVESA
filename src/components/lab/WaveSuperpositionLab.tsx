"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function WaveSuperpositionLab() {
  const [freqA, setFreqA] = useState(3.0);
  const [freqB, setFreqB] = useState(3.6);
  const [phaseShiftDeg, setPhaseShiftDeg] = useState(0);

  const { pathA, pathB, pathSum } = useMemo(() => {
    const width = 640;
    const height = 220;
    const midY = height / 2;
    const steps = 180;
    const phaseRad = (phaseShiftDeg * Math.PI) / 180;

    const ptsA: string[] = [];
    const ptsB: string[] = [];
    const ptsSum: string[] = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * width;
      const angleA = 2 * Math.PI * freqA * t;
      const angleB = 2 * Math.PI * freqB * t + phaseRad;

      const yA = Math.sin(angleA);
      const yB = Math.sin(angleB);
      const ySum = 0.5 * (yA + yB);

      const cmd = i === 0 ? "M" : "L";
      ptsA.push(`${cmd}${x.toFixed(1)},${(midY - yA * 34).toFixed(1)}`);
      ptsB.push(`${cmd}${x.toFixed(1)},${(midY - yB * 34).toFixed(1)}`);
      ptsSum.push(`${cmd}${x.toFixed(1)},${(midY - ySum * 76).toFixed(1)}`);
    }

    return {
      pathA: ptsA.join(" "),
      pathB: ptsB.join(" "),
      pathSum: ptsSum.join(" "),
    };
  }, [freqA, freqB, phaseShiftDeg]);

  const beatFrequency = Math.abs(freqA - freqB).toFixed(1);

  return (
    <Card className="p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Badge tone="turquoise">Interactive Sandbox · Client-Side SVG</Badge>
          </div>
          <h2 className="font-display text-xl font-semibold text-[#F3F5FA] sm:text-2xl">
            Wave Superposition & Beat Envelope Explorer
          </h2>
          <p className="text-sm text-[#A5B1C5]">
            Adjust spatial frequencies and relative phase to observe constructive
            interference, cancellation, and beat modulation in real time.
          </p>
        </div>

        <Button
          variant="subtle"
          size="sm"
          onClick={() => {
            setFreqA(3.0);
            setFreqB(3.6);
            setPhaseShiftDeg(0);
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Parameters
        </Button>
      </div>

      {/* SVG Plot */}
      <div className="rounded-2xl border border-[#28364D] bg-[#0B1020] p-4">
        <svg
          viewBox="0 0 640 220"
          className="h-52 w-full"
          role="img"
          aria-label="Real-time superposition waveform plot"
        >
          <line
            x1="0"
            y1="110"
            x2="640"
            y2="110"
            stroke="#28364D"
            strokeDasharray="4 4"
          />
          <path
            d={pathA}
            fill="none"
            stroke="#70BFFF"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          <path
            d={pathB}
            fill="none"
            stroke="#A78BFA"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          <path
            d={pathSum}
            fill="none"
            stroke="#55D6BE"
            strokeWidth="2.4"
          />
        </svg>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#28364D] pt-3 text-xs text-[#A5B1C5]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#55D6BE]" />
              Superposition ψ₁ + ψ₂
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#70BFFF]/70" />
              Component ψ₁
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#A78BFA]/70" />
              Component ψ₂
            </span>
          </div>
          <span className="font-mono text-[#70BFFF]">
            Δf = {beatFrequency} cycles
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="grid gap-5 md:grid-cols-3">
        <label className="space-y-2 rounded-xl border border-[#28364D] bg-[#111A2E] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#F3F5FA]">Frequency f₁</span>
            <span className="font-mono text-[#70BFFF]">{freqA.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="1"
            max="8"
            step="0.2"
            value={freqA}
            onChange={(e) => setFreqA(Number(e.target.value))}
            className="w-full accent-[#55D6BE] cursor-pointer"
          />
        </label>

        <label className="space-y-2 rounded-xl border border-[#28364D] bg-[#111A2E] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#F3F5FA]">Frequency f₂</span>
            <span className="font-mono text-[#C4B5FD]">{freqB.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="1"
            max="8"
            step="0.2"
            value={freqB}
            onChange={(e) => setFreqB(Number(e.target.value))}
            className="w-full accent-[#A78BFA] cursor-pointer"
          />
        </label>

        <label className="space-y-2 rounded-xl border border-[#28364D] bg-[#111A2E] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#F3F5FA]">Phase Offset Δφ</span>
            <span className="font-mono text-[#55D6BE]">{phaseShiftDeg}°</span>
          </div>
          <input
            type="range"
            min="0"
            max="360"
            step="5"
            value={phaseShiftDeg}
            onChange={(e) => setPhaseShiftDeg(Number(e.target.value))}
            className="w-full accent-[#55D6BE] cursor-pointer"
          />
        </label>
      </div>
    </Card>
  );
}
