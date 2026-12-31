"use client";

import {
  formatPlanetToken,
  getRashiInfo,
  type KundliHousePlacement,
} from "@/data/astrologyData";

export interface KundliSvgProps {
  houses: KundliHousePlacement[];
  lagna: string;
  chandraRashi: string;
  isLimitedMode?: boolean;
  selectedHouse: number | null;
  highlightedHouses: number[];
  onSelectHouse: (houseNumber: number) => void;
  chartTitle?: string;
}

interface HouseGeometry {
  house: number;
  path: string;
  rashiPos: { x: number; y: number };
  planetPos: { x: number; y: number };
  houseTagPos: { x: number; y: number };
  isDiamond: boolean;
}

// 480x480 coordinate space; outer square [20, 460], center (240, 240)
const HOUSE_GEOMETRIES: readonly HouseGeometry[] = [
  {
    house: 1,
    path: "M 240 20 L 350 130 L 240 240 L 130 130 Z",
    rashiPos: { x: 240, y: 82 },
    planetPos: { x: 240, y: 128 },
    houseTagPos: { x: 240, y: 204 },
    isDiamond: true,
  },
  {
    house: 2,
    path: "M 20 20 L 240 20 L 130 130 Z",
    rashiPos: { x: 130, y: 44 },
    planetPos: { x: 130, y: 74 },
    houseTagPos: { x: 130, y: 108 },
    isDiamond: false,
  },
  {
    house: 3,
    path: "M 20 20 L 130 130 L 20 240 Z",
    rashiPos: { x: 52, y: 106 },
    planetPos: { x: 64, y: 138 },
    houseTagPos: { x: 96, y: 134 },
    isDiamond: false,
  },
  {
    house: 4,
    path: "M 130 130 L 240 240 L 130 350 L 20 240 Z",
    rashiPos: { x: 130, y: 192 },
    planetPos: { x: 130, y: 238 },
    houseTagPos: { x: 196, y: 244 },
    isDiamond: true,
  },
  {
    house: 5,
    path: "M 20 240 L 130 350 L 20 460 Z",
    rashiPos: { x: 52, y: 326 },
    planetPos: { x: 64, y: 358 },
    houseTagPos: { x: 96, y: 354 },
    isDiamond: false,
  },
  {
    house: 6,
    path: "M 20 460 L 130 350 L 240 460 Z",
    rashiPos: { x: 130, y: 444 },
    planetPos: { x: 130, y: 414 },
    houseTagPos: { x: 130, y: 382 },
    isDiamond: false,
  },
  {
    house: 7,
    path: "M 240 240 L 350 350 L 240 460 L 130 350 Z",
    rashiPos: { x: 240, y: 304 },
    planetPos: { x: 240, y: 350 },
    houseTagPos: { x: 240, y: 422 },
    isDiamond: true,
  },
  {
    house: 8,
    path: "M 240 460 L 350 350 L 460 460 Z",
    rashiPos: { x: 350, y: 444 },
    planetPos: { x: 350, y: 414 },
    houseTagPos: { x: 350, y: 382 },
    isDiamond: false,
  },
  {
    house: 9,
    path: "M 350 350 L 460 240 L 460 460 Z",
    rashiPos: { x: 428, y: 326 },
    planetPos: { x: 416, y: 358 },
    houseTagPos: { x: 384, y: 354 },
    isDiamond: false,
  },
  {
    house: 10,
    path: "M 240 240 L 350 130 L 460 240 L 350 350 Z",
    rashiPos: { x: 350, y: 192 },
    planetPos: { x: 350, y: 238 },
    houseTagPos: { x: 284, y: 244 },
    isDiamond: true,
  },
  {
    house: 11,
    path: "M 460 20 L 460 240 L 350 130 Z",
    rashiPos: { x: 428, y: 106 },
    planetPos: { x: 416, y: 138 },
    houseTagPos: { x: 384, y: 134 },
    isDiamond: false,
  },
  {
    house: 12,
    path: "M 240 20 L 460 20 L 350 130 Z",
    rashiPos: { x: 350, y: 44 },
    planetPos: { x: 350, y: 74 },
    houseTagPos: { x: 350, y: 108 },
    isDiamond: false,
  },
];

export function NorthIndianChartSvg({
  houses,
  lagna,
  chandraRashi,
  isLimitedMode = false,
  selectedHouse,
  highlightedHouses,
  onSelectHouse,
  chartTitle = "Illustrative North Indian Kundli Chart",
}: KundliSvgProps) {
  const houseMap = new Map<number, KundliHousePlacement>(
    houses.map((h) => [h.house, h])
  );

  const summaryParts = houses
    .filter((h) => h.planets.length > 0)
    .map((h) => `House ${h.house} (${h.rashi}): ${h.planets.join(", ")}`);

  const svgAriaLabel = `${chartTitle}. ${
    isLimitedMode
      ? `Birth time unknown: Lagna and house cusps withheld. Chandra Rashi: ${chandraRashi}.`
      : `Lagna: ${lagna}. Chandra Rashi: ${chandraRashi}.`
  } ${summaryParts.join("; ")}. Illustrative sample chart only.`;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-xl border border-[#e8c987]/25 bg-[#070a24] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e8c987]">
            North Indian · Diamond (Lagna Fixed)
          </span>
          <span className="rounded-full border border-[#e8c987]/30 bg-[#0e1438] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#f7f4ef]">
            {isLimitedMode ? "Limited · Lagna Off" : "Illustrative Demo"}
          </span>
        </div>

        <svg
          viewBox="0 0 480 480"
          className="mx-auto block h-auto w-full max-w-[440px] select-none"
          role="img"
          aria-label={svgAriaLabel}
        >
          <title>{chartTitle}</title>
          <desc>{svgAriaLabel}</desc>

          <defs>
            <linearGradient id="northGoldStroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e8c987" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#c9a35c" stopOpacity="0.55" />
            </linearGradient>
          </defs>

          {/* Outer cosmic frame */}
          <rect
            x="20"
            y="20"
            width="440"
            height="440"
            rx="4"
            fill="#0b1030"
            stroke="url(#northGoldStroke)"
            strokeWidth="1.5"
          />

          {/* 12 Interactive House Polygons */}
          {HOUSE_GEOMETRIES.map((geom) => {
            const data = houseMap.get(geom.house);
            const rashiInfo = data ? getRashiInfo(data.rashi) : null;
            const isSelected = selectedHouse === geom.house;
            const isHighlighted = highlightedHouses.includes(geom.house);
            const planets = data?.planets ?? [];
            const formattedPlanets = planets.map(formatPlanetToken);

            const fill = isSelected
              ? "rgba(232, 201, 135, 0.24)"
              : isHighlighted
                ? "rgba(154, 140, 255, 0.16)"
                : isLimitedMode && geom.house !== 10
                  ? "rgba(14, 20, 56, 0.52)"
                  : "rgba(14, 20, 56, 0.72)";

            const stroke = isSelected
              ? "#e8c987"
              : isHighlighted
                ? "#9a8cff"
                : "rgba(232, 201, 135, 0.42)";

            const strokeWidth = isSelected ? 2.2 : isHighlighted ? 1.6 : 1;

            return (
              <g
                key={geom.house}
                onClick={() => onSelectHouse(geom.house)}
                className="cursor-pointer transition-opacity hover:opacity-95"
              >
                <path
                  d={geom.path}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                />

                {/* Rashi number (or ? when time unknown) */}
                <text
                  x={geom.rashiPos.x}
                  y={geom.rashiPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelected ? "#f7f4ef" : "#e8c987"}
                  fontSize={geom.isDiamond ? "13" : "11"}
                  fontWeight="600"
                  className="tabular-nums"
                >
                  {isLimitedMode ? "?" : (rashiInfo?.number ?? geom.house)}
                  {geom.isDiamond && !isLimitedMode && rashiInfo
                    ? ` · ${rashiInfo.short}`
                    : ""}
                </text>

                {/* Subtle Bhava index */}
                <text
                  x={geom.houseTagPos.x}
                  y={geom.houseTagPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isHighlighted ? "#d8d2ff" : "rgba(200, 196, 188, 0.6)"}
                  fontSize="9.5"
                  fontWeight="500"
                >
                  {geom.house === 1
                    ? isLimitedMode
                      ? "H1 (Off)"
                      : "H1 · Lagna"
                    : `H${geom.house}`}
                </text>

                {/* Planet abbreviations */}
                {formattedPlanets.length > 0 ? (
                  <g>
                    {formattedPlanets.slice(0, 3).map((token, idx) => {
                      const lineSpacing = geom.isDiamond ? 16 : 14;
                      const startOffset =
                        -((Math.min(formattedPlanets.length, 3) - 1) * lineSpacing) / 2;
                      const yPos = geom.planetPos.y + startOffset + idx * lineSpacing;

                      return (
                        <text
                          key={`${geom.house}-${token.fullText}`}
                          x={geom.planetPos.x}
                          y={yPos}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#f7f4ef"
                          fontSize={geom.isDiamond ? "11.5" : "10"}
                          fontWeight="600"
                        >
                          {token.short}
                          {token.statusFlag ? ` ${token.statusFlag}` : ""}
                        </text>
                      );
                    })}
                    {formattedPlanets.length > 3 && (
                      <text
                        x={geom.planetPos.x}
                        y={geom.planetPos.y + 24}
                        textAnchor="middle"
                        fill="#c9a35c"
                        fontSize="9"
                      >
                        +{formattedPlanets.length - 3} more
                      </text>
                    )}
                  </g>
                ) : (
                  isLimitedMode &&
                  geom.house === 7 && (
                    <text
                      x={geom.planetPos.x}
                      y={geom.planetPos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#9a8cff"
                      fontSize="9.5"
                    >
                      Withheld
                    </text>
                  )
                )}
              </g>
            );
          })}

          {/* Crisp outer square border */}
          <rect
            x="20"
            y="20"
            width="440"
            height="440"
            rx="4"
            fill="none"
            stroke="#e8c987"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            pointerEvents="none"
          />
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#e8c987]/15 pt-2.5 text-[11px] text-[#c8c4bc]">
          <span>
            Click any house diamond or use keys below · Ex = Exalted, Db = Debilitated, C = Combust, R = Retrograde
          </span>
          <span className="text-[#e8c987]">Illustrative chart</span>
        </div>
      </div>

      {/* Keyboard-accessible 12-house selector strip */}
      <KundliHouseSelector
        houses={houses}
        isLimitedMode={isLimitedMode}
        selectedHouse={selectedHouse}
        highlightedHouses={highlightedHouses}
        onSelectHouse={onSelectHouse}
        mode="north"
      />
    </div>
  );
}

export interface KundliHouseSelectorProps {
  houses: KundliHousePlacement[];
  isLimitedMode: boolean;
  selectedHouse: number | null;
  highlightedHouses: number[];
  onSelectHouse: (houseNumber: number) => void;
  mode: "north" | "south";
}

export function KundliHouseSelector({
  houses,
  isLimitedMode,
  selectedHouse,
  highlightedHouses,
  onSelectHouse,
  mode,
}: KundliHouseSelectorProps) {
  return (
    <div
      role="group"
      aria-label={
        mode === "north"
          ? "Inspect North Indian chart houses 1 to 12"
          : "Inspect South Indian chart signs and houses"
      }
      className="grid grid-cols-4 gap-1.5 sm:grid-cols-6"
    >
      {houses.map((h) => {
        const isSelected = selectedHouse === h.house;
        const isHighlighted = highlightedHouses.includes(h.house);
        const primaryText =
          mode === "south" && !isLimitedMode ? h.rashi : `H${h.house}`;
        const secondaryText = isLimitedMode
          ? "Lagna off"
          : mode === "south"
            ? `House ${h.house}`
            : h.rashi;

        return (
          <button
            key={h.house}
            type="button"
            onClick={() => onSelectHouse(h.house)}
            aria-pressed={isSelected}
            aria-label={`House ${h.house}, ${h.rashi}${
              h.planets.length > 0
                ? `, planets: ${h.planets.join(", ")}`
                : ", empty"
            }`}
            className={`rounded-md border px-2 py-1.5 text-left text-xs transition-colors ${
              isSelected
                ? "border-[#e8c987] bg-[#070a24] text-[#e8c987]"
                : isHighlighted
                  ? "border-[#6b4e16] bg-[#f7f4ef] text-[#141311] ring-1 ring-[#c9a35c]"
                  : "border-[#141311]/15 bg-[#f7f4ef] text-[#141311] hover:border-[#6b4e16]"
            }`}
          >
            <span className="block font-semibold tabular-nums">
              {primaryText}
            </span>
            <span
              className={`block truncate text-[10px] ${
                isSelected ? "text-[#c8c4bc]" : "text-[#4d4841]"
              }`}
            >
              {secondaryText}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default NorthIndianChartSvg;
