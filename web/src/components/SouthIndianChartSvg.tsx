"use client";

import {
  formatPlanetToken,
  getRashiInfo,
  RASHI_DEFINITIONS,
  type KundliHousePlacement,
} from "@/data/astrologyData";
import {
  KundliHouseSelector,
  type KundliSvgProps,
} from "@/components/NorthIndianChartSvg";

interface SouthSignCell {
  rashiNumber: number;
  col: number;
  row: number;
}

// Traditional clockwise fixed-sign perimeter layout (Pisces top-left)
const SOUTH_SIGN_CELLS: readonly SouthSignCell[] = [
  { rashiNumber: 12, col: 0, row: 0 }, // Pisces
  { rashiNumber: 1, col: 1, row: 0 }, // Aries
  { rashiNumber: 2, col: 2, row: 0 }, // Taurus
  { rashiNumber: 3, col: 3, row: 0 }, // Gemini
  { rashiNumber: 4, col: 3, row: 1 }, // Cancer
  { rashiNumber: 5, col: 3, row: 2 }, // Leo
  { rashiNumber: 6, col: 3, row: 3 }, // Virgo
  { rashiNumber: 7, col: 2, row: 3 }, // Libra
  { rashiNumber: 8, col: 1, row: 3 }, // Scorpio
  { rashiNumber: 9, col: 0, row: 3 }, // Sagittarius
  { rashiNumber: 10, col: 0, row: 2 }, // Capricorn
  { rashiNumber: 11, col: 0, row: 1 }, // Aquarius
];

const PAD = 20;
const CELL = 110;

export function SouthIndianChartSvg({
  houses,
  lagna,
  chandraRashi,
  isLimitedMode = false,
  selectedHouse,
  highlightedHouses,
  onSelectHouse,
  chartTitle = "Illustrative South Indian Kundli Chart",
}: KundliSvgProps) {
  const chandraInfo = getRashiInfo(chandraRashi);
  const chandraNum = chandraInfo?.number ?? 2;
  const tenthFromMoonNum = ((chandraNum - 1 + 9) % 12) + 1;

  // Map fixed Rashi number -> matching KundliHousePlacement when Lagna is known
  const houseByRashiNum = new Map<number, KundliHousePlacement>();
  if (!isLimitedMode) {
    for (const h of houses) {
      const info = getRashiInfo(h.rashi);
      if (info) {
        houseByRashiNum.set(info.number, h);
      }
    }
  }

  const summaryParts = houses
    .filter((h) => h.planets.length > 0)
    .map((h) => `House ${h.house} (${h.rashi}): ${h.planets.join(", ")}`);

  const svgAriaLabel = `${chartTitle}. Fixed-sign 12-box perimeter grid. ${
    isLimitedMode
      ? `Birth time unknown: Lagna and house cusps withheld. Chandra Rashi: ${chandraRashi}.`
      : `Lagna: ${lagna}. Chandra Rashi: ${chandraRashi}.`
  } ${summaryParts.join("; ")}. Illustrative sample chart only.`;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-xl border border-[#e8c987]/25 bg-[#070a24] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e8c987]">
            South Indian · Fixed Sign (Rashi Grid)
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

          {/* Outer cosmic frame */}
          <rect
            x={PAD}
            y={PAD}
            width={CELL * 4}
            height={CELL * 4}
            rx="4"
            fill="#0b1030"
            stroke="#e8c987"
            strokeOpacity="0.65"
            strokeWidth="1.5"
          />

          {/* Center 2x2 Courtyard */}
          <rect
            x={PAD + CELL}
            y={PAD + CELL}
            width={CELL * 2}
            height={CELL * 2}
            fill="#080d29"
            stroke="rgba(232, 201, 135, 0.32)"
            strokeWidth="1"
          />
          <text
            x={240}
            y={202}
            textAnchor="middle"
            fill="#e8c987"
            fontSize="11"
            fontWeight="600"
            letterSpacing="1.6"
          >
            {isLimitedMode ? "LIMITED MODE" : "RASHI CHAKRA"}
          </text>
          <text
            x={240}
            y={228}
            textAnchor="middle"
            fill="#f7f4ef"
            fontSize="13"
            fontWeight="600"
          >
            {isLimitedMode ? "Lagna Withheld" : lagna.split(" ")[0]}
          </text>
          <text
            x={240}
            y={250}
            textAnchor="middle"
            fill="#c8c4bc"
            fontSize="10.5"
          >
            {isLimitedMode
              ? "Birth time unknown"
              : `Chandra: ${chandraRashi.split(" ")[0]}`}
          </text>
          <text
            x={240}
            y={278}
            textAnchor="middle"
            fill="#9a8cff"
            fontSize="9.5"
          >
            Illustrative demo chart
          </text>

          {/* 12 Perimeter Sign Boxes */}
          {SOUTH_SIGN_CELLS.map((cell) => {
            const x = PAD + cell.col * CELL;
            const y = PAD + cell.row * CELL;
            const rashiDef = RASHI_DEFINITIONS.find(
              (r) => r.number === cell.rashiNumber
            )!;
            const mappedHouse = houseByRashiNum.get(cell.rashiNumber);

            // In limited mode, map Chandra box to house 1 anchor conceptually & 10th-from-Moon to house 10
            const fallbackTargetHouse = isLimitedMode
              ? cell.rashiNumber === tenthFromMoonNum
                ? 10
                : cell.rashiNumber === chandraNum
                  ? 1
                  : null
              : null;
            const targetHouseNum = mappedHouse?.house ?? fallbackTargetHouse;

            const isSelected =
              targetHouseNum !== null && selectedHouse === targetHouseNum;
            const isHighlighted =
              targetHouseNum !== null &&
              highlightedHouses.includes(targetHouseNum);
            const isLagnaBox = !isLimitedMode && mappedHouse?.house === 1;
            const isMoonBox = cell.rashiNumber === chandraNum;

            const rawPlanets = mappedHouse
              ? mappedHouse.planets
              : isLimitedMode && cell.rashiNumber === tenthFromMoonNum
                ? houses.find((h) => h.house === 10)?.planets ?? []
                : [];
            const formattedPlanets = rawPlanets.map(formatPlanetToken);

            const fill = isSelected
              ? "rgba(232, 201, 135, 0.24)"
              : isHighlighted
                ? "rgba(154, 140, 255, 0.17)"
                : "rgba(14, 20, 56, 0.72)";

            const stroke = isSelected
              ? "#e8c987"
              : isHighlighted
                ? "#9a8cff"
                : "rgba(232, 201, 135, 0.35)";

            return (
              <g
                key={cell.rashiNumber}
                onClick={() => {
                  if (targetHouseNum !== null) {
                    onSelectHouse(targetHouseNum);
                  }
                }}
                className={
                  targetHouseNum !== null
                    ? "cursor-pointer transition-opacity hover:opacity-95"
                    : "opacity-80"
                }
              >
                <rect
                  x={x}
                  y={y}
                  width={CELL}
                  height={CELL}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isSelected ? 2.2 : isHighlighted ? 1.6 : 1}
                />

                {/* Traditional South Indian double diagonal slash in Lagna box */}
                {isLagnaBox && (
                  <g stroke="#e8c987" strokeWidth="1.2" strokeOpacity="0.85">
                    <line x1={x} y1={y + 24} x2={x + 24} y2={y} />
                    <line x1={x} y1={y + 32} x2={x + 32} y2={y} />
                  </g>
                )}

                {/* Sign Short Name + Number */}
                <text
                  x={x + 8}
                  y={y + 18}
                  fill="#e8c987"
                  fontSize="10.5"
                  fontWeight="600"
                  className="tabular-nums"
                >
                  {rashiDef.number}. {rashiDef.short}
                </text>

                {/* House tag (or Moon-relative tag in limited mode) */}
                {!isLimitedMode && mappedHouse ? (
                  <text
                    x={x + CELL - 8}
                    y={y + 18}
                    textAnchor="end"
                    fill={isLagnaBox ? "#e8c987" : "#c8c4bc"}
                    fontSize="9.5"
                    fontWeight="600"
                  >
                    {isLagnaBox ? "Asc·H1" : `H${mappedHouse.house}`}
                  </text>
                ) : (
                  isLimitedMode &&
                  (isMoonBox || cell.rashiNumber === tenthFromMoonNum) && (
                    <text
                      x={x + CELL - 8}
                      y={y + 18}
                      textAnchor="end"
                      fill="#9a8cff"
                      fontSize="9"
                      fontWeight="600"
                    >
                      {isMoonBox ? "Chandra" : "10th/Mo"}
                    </text>
                  )
                )}

                {/* Planets inside box */}
                {formattedPlanets.slice(0, 3).map((token, idx) => (
                  <text
                    key={`${cell.rashiNumber}-${token.fullText}`}
                    x={x + CELL / 2}
                    y={y + 46 + idx * 17}
                    textAnchor="middle"
                    fill="#f7f4ef"
                    fontSize="11"
                    fontWeight="600"
                  >
                    {token.short}
                    {token.statusFlag ? ` ${token.statusFlag}` : ""}
                  </text>
                ))}

                {/* Full Sanskrit name at bottom of cell */}
                <text
                  x={x + CELL / 2}
                  y={y + CELL - 10}
                  textAnchor="middle"
                  fill="rgba(200, 196, 188, 0.55)"
                  fontSize="9"
                >
                  {rashiDef.sanskrit}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#e8c987]/15 pt-2.5 text-[11px] text-[#c8c4bc]">
          <span>
            Fixed clockwise Rashis (Pisces top-left) · Double corner line marks Ascendant (Lagna)
          </span>
          <span className="text-[#e8c987]">Illustrative chart</span>
        </div>
      </div>

      {/* Keyboard-accessible 12-house / sign selector strip */}
      <KundliHouseSelector
        houses={houses}
        isLimitedMode={isLimitedMode}
        selectedHouse={selectedHouse}
        highlightedHouses={highlightedHouses}
        onSelectHouse={onSelectHouse}
        mode="south"
      />
    </div>
  );
}

export default SouthIndianChartSvg;
