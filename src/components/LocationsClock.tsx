import React, { useEffect, useState } from 'react';
import { LOCATIONS, StoreLocation } from '../data/coffeeData';

interface LocationsClockProps {
  icedLatteImage: string;
  scrollAngle: number;
  selectedLocationId: string;
  onSelectLocation: (loc: StoreLocation) => void;
}

export const LocationsClock: React.FC<LocationsClockProps> = ({
  icedLatteImage,
  scrollAngle,
  selectedLocationId,
  onSelectLocation,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Real San Francisco / local time angles + subtle scroll sweep
  const seconds = now.getSeconds();
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  const hourDeg = hours * 30 + scrollAngle * 0.25;
  const minuteDeg = minutes * 6 + scrollAngle * 0.6;
  const secondDeg = seconds * 6;

  const ticks = Array.from({ length: 60 }, (_, i) => i);
  const numbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <section
      id="locations"
      className="relative bg-[#EFEFEF] text-[#14110F] pt-10 pb-20 md:pt-14 md:pb-28 px-5 md:px-10 overflow-hidden"
    >
      {/* Subtle large architectural curve flourish in background */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.045]"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M-120 760 C 260 120, 620 820, 920 260 C 1100 -80, 1340 420, 1560 120"
          stroke="#14110F"
          strokeWidth="120"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Top Kicker */}
        <div className="flex items-center justify-between mb-8 md:mb-6">
          <p className="font-mono-tech text-[11px] tracking-[0.08em] uppercase text-[#5C5650]">
            // OUR LOCATIONS
          </p>
          <p className="font-mono-tech text-[11px] tracking-[0.08em] uppercase text-[#5C5650] md:hidden">
            OPEN DAILY · 07:00 - 21:00
          </p>
        </div>

        {/* Giant Analog Clock Dial + Center 3D Iced Latte */}
        <div className="relative mx-auto w-[310px] h-[310px] sm:w-[440px] sm:h-[440px] md:w-[540px] md:h-[540px] flex items-center justify-center my-4 md:my-6">
          {/* Circular dial plate */}
          <div className="absolute inset-0 rounded-full bg-[#F7F6F3] shadow-[0_24px_80px_rgba(20,17,15,0.06)] border border-black/[0.06]" />

          {/* SVG Tick Marks & Hands */}
          <svg
            viewBox="0 0 400 400"
            className="absolute inset-0 w-full h-full"
            aria-label="Live specialty coffee bar analog clock"
          >
            {/* 60 Radial Ticks */}
            {ticks.map((i) => {
              const isMajor = i % 5 === 0;
              const angle = (i * 6 * Math.PI) / 180;
              const rOuter = 190;
              const rInner = isMajor ? 176 : 182;
              const x1 = 200 + Math.sin(angle) * rInner;
              const y1 = 200 - Math.cos(angle) * rInner;
              const x2 = 200 + Math.sin(angle) * rOuter;
              const y2 = 200 - Math.cos(angle) * rOuter;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isMajor ? '#14110F' : '#B5B0A8'}
                  strokeWidth={isMajor ? '1.6' : '1'}
                />
              );
            })}

            {/* Hour Numbers */}
            {numbers.map((num, idx) => {
              const angle = (idx * 30 * Math.PI) / 180;
              const rNum = 152;
              const x = 200 + Math.sin(angle) * rNum;
              const y = 200 - Math.cos(angle) * rNum;
              return (
                <text
                  key={num}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#14110F"
                  fontSize="17"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="500"
                >
                  {num}
                </text>
              );
            })}

            {/* Clock Hands (behind the floating Iced Latte cup, extending radially) */}
            <g transform={`rotate(${hourDeg} 200 200)`}>
              <line
                x1="200"
                y1="200"
                x2="200"
                y2="108"
                stroke="#14110F"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>
            <g transform={`rotate(${minuteDeg} 200 200)`}>
              <line
                x1="200"
                y1="200"
                x2="200"
                y2="78"
                stroke="#14110F"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>
            <g transform={`rotate(${secondDeg} 200 200)`}>
              <line
                x1="200"
                y1="215"
                x2="200"
                y2="68"
                stroke="#8D5834"
                strokeWidth="1"
                strokeLinecap="round"
              />
            </g>
          </svg>

          {/* Center 3D Iced Latte Cup */}
          <div
            className="relative z-10 w-[56%] h-[56%] flex items-center justify-center pointer-events-none select-none transition-transform duration-300 ease-out"
            style={{
              transform: `rotate(${Math.sin(scrollAngle * 0.015) * 4}deg) translateY(-4px)`,
              filter: 'drop-shadow(0 18px 26px rgba(24, 15, 9, 0.24))',
            }}
          >
            {icedLatteImage && (
              <img
                src={icedLatteImage}
                alt="brewns Iced Latte"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            )}
          </div>
        </div>

        {/* Bottom Locations & Hours Row */}
        <div className="mt-10 md:mt-6 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 md:flex md:flex-col gap-4 md:gap-3.5">
            {LOCATIONS.map((loc) => {
              const isSelected = loc.id === selectedLocationId;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onSelectLocation(loc)}
                  className={`text-left group transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#14110F] ${
                    isSelected ? 'text-[#14110F]' : 'text-[#3F3A35] hover:text-[#14110F]'
                  }`}
                >
                  <div className="font-mono-tech text-[11px] leading-[1.45] uppercase tracking-[0.04em] flex items-center gap-2">
                    <span className={isSelected ? 'underline underline-offset-4' : ''}>
                      {loc.street}
                    </span>
                    <span className="text-[10px] text-[#7A7269] opacity-0 group-hover:opacity-100 transition-opacity">
                      · {loc.waitTime} WAIT
                    </span>
                  </div>
                  <div className="font-mono-tech text-[11px] leading-[1.45] uppercase tracking-[0.04em] text-[#6B645C]">
                    {loc.city}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="hidden md:block text-right font-mono-tech text-[11px] leading-[1.5] uppercase tracking-[0.05em]">
            <div className="text-[#6B645C]">OPEN DAILY</div>
            <div className="text-[#14110F] font-medium">07:00 - 21:00</div>
          </div>
        </div>
      </div>
    </section>
  );
};
