import React from 'react';
import { FoodTheme, FractionValue } from '../types/game';

interface MathFractionProps {
  value: FractionValue;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const MathFractionText: React.FC<MathFractionProps> = ({
  value,
  size = 'md',
  className = '',
}) => {
  const numClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl font-bold leading-none'
      : size === 'sm'
      ? 'text-sm font-bold leading-none'
      : 'text-lg font-bold leading-none';

  const wholeClass =
    size === 'lg'
      ? 'text-3xl sm:text-4xl font-bold mr-1.5'
      : size === 'sm'
      ? 'text-base font-bold mr-1'
      : 'text-2xl font-bold mr-1.5';

  return (
    <span className={`inline-flex items-center tabular-math align-middle ${className}`}>
      {value.wholePrefix !== undefined && value.wholePrefix > 0 && (
        <span className={wholeClass}>{value.wholePrefix}</span>
      )}
      <span className="inline-flex flex-col items-center justify-center">
        <span className={`${numClass} px-1`}>{value.numerator}</span>
        <span className="w-full h-[2px] bg-current my-0.5 rounded-full" />
        <span className={`${numClass} px-1`}>{value.denominator}</span>
      </span>
    </span>
  );
};

interface FractionPieGroupProps {
  food: FoodTheme;
  denominator: number;
  filledSlices: number;
  previewExtraSlices?: number;
  totalCirclesOverride?: number;
  compact?: boolean;
}

const FOOD_PALETTE: Record<
  FoodTheme,
  { fill: string; previewFill: string; rim: string; empty: string; accent: string }
> = {
  martabak: {
    fill: '#D97706',
    previewFill: '#10B981',
    rim: '#78350F',
    empty: '#F1F5F9',
    accent: '#FEF3C7',
  },
  semangka: {
    fill: '#EF4444',
    previewFill: '#10B981',
    rim: '#15803D',
    empty: '#F1F5F9',
    accent: '#1E293B',
  },
  pizza: {
    fill: '#F59E0B',
    previewFill: '#10B981',
    rim: '#B45309',
    empty: '#F1F5F9',
    accent: '#DC2626',
  },
  kue: {
    fill: '#10B981',
    previewFill: '#0284C7',
    rim: '#065F46',
    empty: '#F1F5F9',
    accent: '#ECFDF5',
  },
};

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

export const FractionPieGroup: React.FC<FractionPieGroupProps> = ({
  food,
  denominator,
  filledSlices,
  previewExtraSlices = 0,
  totalCirclesOverride,
  compact = false,
}) => {
  const palette = FOOD_PALETTE[food];
  const totalSlicesNeeded = filledSlices + previewExtraSlices;
  const minCircles = Math.max(1, Math.ceil(totalSlicesNeeded / denominator));
  const circleCount = totalCirclesOverride
    ? Math.max(minCircles, totalCirclesOverride)
    : minCircles;

  const size = compact ? 76 : 96;
  const cx = size / 2;
  const cy = size / 2;
  const radius = compact ? 30 : 38;

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {Array.from({ length: circleCount }).map((_, circleIdx) => {
        const startSliceIdx = circleIdx * denominator;
        const slicesInCircle = Math.max(
          0,
          Math.min(denominator, filledSlices - startSliceIdx)
        );
        const totalAfterPreviewInCircle = Math.max(
          0,
          Math.min(denominator, filledSlices + previewExtraSlices - startSliceIdx)
        );
        const isWholeComplete = totalAfterPreviewInCircle === denominator;

        return (
          <div
            key={circleIdx}
            className="flex flex-col items-center gap-1"
          >
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className={`transition-transform duration-200 ${
                isWholeComplete ? 'scale-105' : ''
              }`}
              aria-label={`Lingkaran ke-${circleIdx + 1}: ${totalAfterPreviewInCircle} dari ${denominator} bagian`}
            >
              {/* Outer crust/rind */}
              <circle
                cx={cx}
                cy={cy}
                r={radius + 4}
                fill={isWholeComplete ? palette.rim : '#CBD5E1'}
                className="transition-colors duration-200"
              />
              <circle cx={cx} cy={cy} r={radius} fill={palette.empty} />

              {Array.from({ length: denominator }).map((__, sliceIdx) => {
                const startAngle = (sliceIdx * 360) / denominator;
                const endAngle = ((sliceIdx + 1) * 360) / denominator;
                const isOriginalFilled = sliceIdx < slicesInCircle;
                const isPreviewFilled =
                  !isOriginalFilled && sliceIdx < totalAfterPreviewInCircle;

                const sliceColor = isOriginalFilled
                  ? palette.fill
                  : isPreviewFilled
                  ? palette.previewFill
                  : '#FFFFFF';

                const pathD =
                  denominator === 1
                    ? ''
                    : createSlicePath(cx, cy, radius, startAngle, endAngle);

                const midAngle = (startAngle + endAngle) / 2;
                const dotPos = polarToCartesian(cx, cy, radius * 0.58, midAngle);

                return (
                  <g key={sliceIdx}>
                    {denominator === 1 ? (
                      <circle cx={cx} cy={cy} r={radius} fill={sliceColor} />
                    ) : (
                      <path
                        d={pathD}
                        fill={sliceColor}
                        stroke={isOriginalFilled || isPreviewFilled ? '#FFFFFF' : '#CBD5E1'}
                        strokeWidth={2}
                        strokeDasharray={
                          !isOriginalFilled && !isPreviewFilled ? '3 2' : undefined
                        }
                        className="transition-colors duration-200"
                      />
                    )}
                    {(isOriginalFilled || isPreviewFilled) && (
                      <circle
                        cx={dotPos.x}
                        cy={dotPos.y}
                        r={compact ? 2.2 : 2.8}
                        fill={palette.accent}
                        opacity={0.85}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
            <span className="text-xs font-medium text-slate-600 tabular-math">
              {totalAfterPreviewInCircle}/{denominator}
              {isWholeComplete ? ' (Utuh)' : ''}
            </span>
          </div>
        );
      })}
    </div>
  );
};
