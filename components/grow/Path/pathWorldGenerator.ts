import { PixelRatio } from 'react-native';

export const FUTURE_PEEK_RATIO = 0.15;

export interface MarkerPoint {
  dayNumber: number;
  x: number;
  y: number;
  markerType: 'stoneA' | 'stoneB' | 'milestone';
  isCurrent: boolean;
  isCompleted: boolean;
  isMilestone: boolean;
}

export interface ChunkSlice {
  id: string;
  chunkKey: 'path1' | 'path2' | 'path3' | 'path1Base' | 'path2Base' | 'path3Base';
  top: number;
  height: number;
  fullHeight: number;
  width: number;
  isPartial: boolean;
  isFlipped: boolean;
}

export interface GeneratedWorld {
  totalHeight: number;
  canvasWidth: number;
  currentDayY: number;
  overlayHeight: number;
  chunks: ChunkSlice[];
  markers: MarkerPoint[];
  trailPathString: string;
}

const CHUNK_KEYS_OVERLAP: ChunkSlice['chunkKey'][] = [
  'path1',
  'path2',
  'path3'
];

const CHUNK_KEYS_BASE: ChunkSlice['chunkKey'][] = [
  'path1Base',
  'path2Base',
  'path3Base'
];

const CHUNK_POINTS: [number, number][][] = [
  [
    [0.544, 0.82],
    [0.552, 0.72],
    [0.609, 0.61],
    [0.553, 0.49],
    [0.6, 0.37],
    [0.543, 0.25],
    [0.609, 0.12]
  ],
  [
    [0.609, 0.89],
    [0.547, 0.76],
    [0.505, 0.63],
    [0.449, 0.5],
    [0.448, 0.37],
    [0.498, 0.24],
    [0.502, 0.11]
  ],
  [
    [0.506, 0.89],
    [0.56, 0.76],
    [0.564, 0.63],
    [0.667, 0.5],
    [0.555, 0.37],
    [0.484, 0.24],
    [0.561, 0.11]
  ]
];

function catmullRomToBezier(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  const extended = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < extended.length - 2; i++) {
    const p0 = extended[i - 1];
    const p1 = extended[i];
    const p2 = extended[i + 1];
    const p3 = extended[i + 2];

    const cp1x = p1.x + (p2.x - p0.x) / 6.0;
    const cp1y = p1.y + (p2.y - p0.y) / 6.0;
    const cp2x = p2.x - (p3.x - p1.x) / 6.0;
    const cp2y = p2.y - (p3.y - p1.y) / 6.0;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function generatePathWorld(
  daysCount: number,
  latestDayNumber: number,
  canvasWidth: number,
  screenHeight: number,
  futurePeekRatio: number = FUTURE_PEEK_RATIO
): GeneratedWorld {
  const currentDay = Math.max(1, latestDayNumber);
  const rawTileHeight = canvasWidth * (1672 / 941);
  const chunkHeight = Math.round(PixelRatio.roundToNearestPixel(rawTileHeight));
  const overlap = Math.round(PixelRatio.roundToNearestPixel(28));
  const effectiveHeight = chunkHeight - overlap;
  const futureZoneHeight = Math.round(PixelRatio.roundToNearestPixel(futurePeekRatio * screenHeight));
  const bottomPadding = Math.round(PixelRatio.roundToNearestPixel(24));

  const currentChunkIdx = Math.floor((currentDay - 1) / 7);
  const currentPointIdx = (currentDay - 1) % 7;
  const currentNormPt = CHUNK_POINTS[currentChunkIdx % CHUNK_POINTS.length][currentPointIdx];

  const currentDistFromBottom = currentChunkIdx * effectiveHeight + Math.round(chunkHeight * (1.0 - currentNormPt[1])) + bottomPadding;
  const heightNeeded = currentDistFromBottom + futureZoneHeight;
  const totalHeight = Math.round(Math.max(screenHeight, heightNeeded));

  const currentDayY = totalHeight - currentDistFromBottom;
  const overlayHeight = Math.max(0, currentDayY - 20);

  const chunks: ChunkSlice[] = [];
  let c = 0;
  while (true) {
    const tileBottom = totalHeight - c * effectiveHeight;
    if (tileBottom <= 0) break;
    const tileTop = tileBottom - chunkHeight;
    const isPartial = tileTop < 0;
    const containerTop = Math.max(0, tileTop);
    const containerHeight = isPartial ? tileBottom : chunkHeight;
    const isBase = c === 0;

    const chunkKey = isBase
      ? CHUNK_KEYS_BASE[c % CHUNK_KEYS_BASE.length]
      : CHUNK_KEYS_OVERLAP[c % CHUNK_KEYS_OVERLAP.length];

    chunks.push({
      id: `chunk_${c}`,
      chunkKey,
      top: containerTop,
      height: containerHeight,
      fullHeight: chunkHeight,
      width: canvasWidth,
      isPartial,
      isFlipped: c % 2 === 1
    });

    c++;
  }

  const markers: MarkerPoint[] = [];
  const trailPoints: { x: number; y: number }[] = [];

  for (let i = 0; i < currentDay; i++) {
    const day = i + 1;
    const chunkIdx = Math.floor((day - 1) / 7);
    const pointIdx = (day - 1) % 7;
    const chunkBottom = totalHeight - chunkIdx * effectiveHeight;
    const chunkTop = chunkBottom - chunkHeight;
    const isFlipped = chunkIdx % 2 === 1;

    const basePt = CHUNK_POINTS[chunkIdx % CHUNK_POINTS.length][pointIdx];
    const normX = isFlipped ? 1.0 - basePt[0] : basePt[0];
    const normY = basePt[1];

    const x = Math.round(canvasWidth * normX);
    const y = Math.round(chunkTop + chunkHeight * normY);

    const isCurrent = day === currentDay;
    const isCompleted = day < currentDay;
    const isMilestone = day % 7 === 0 || day % 7 === 2;

    let markerType: MarkerPoint['markerType'] = 'stoneA';
    if (isMilestone || isCurrent) {
      markerType = 'milestone';
    } else {
      markerType = day % 2 === 0 ? 'stoneB' : 'stoneA';
    }

    markers.push({
      dayNumber: day,
      x,
      y,
      markerType,
      isCurrent,
      isCompleted,
      isMilestone
    });

    trailPoints.push({ x, y });
  }

  const trailPathString = catmullRomToBezier(trailPoints);

  return {
    totalHeight,
    canvasWidth,
    currentDayY,
    overlayHeight,
    chunks,
    markers,
    trailPathString
  };
}
