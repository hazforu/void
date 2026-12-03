import { PixelRatio } from 'react-native';

export const FUTURE_PEEK_RATIO = 0.26;

export interface MarkerPoint {
  dayNumber: number;
  x: number;
  y: number;
  markerType: 'locked' | 'current' | 'done';
  isCurrent: boolean;
  isCompleted: boolean;
  isMilestone: boolean;
}

export interface ChunkSlice {
  id: string;
  chunkKey: 'path1' | 'path2' | 'path3';
  top: number;
  height: number;
  fullHeight: number;
  width: number;
  imageOffsetTop: number;
  isClipped: boolean;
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

const CHUNK_KEYS: ChunkSlice['chunkKey'][] = ['path1', 'path2', 'path3'];

const CHUNK_POINTS: [number, number][][] = [
  [
    [0.500, 0.89],
    [0.611, 0.76],
    [0.450, 0.63],
    [0.471, 0.50],
    [0.656, 0.37],
    [0.554, 0.24],
    [0.464, 0.11]
  ],
  [
    [0.506, 0.89],
    [0.574, 0.76],
    [0.547, 0.63],
    [0.488, 0.49],
    [0.634, 0.37],
    [0.544, 0.24],
    [0.462, 0.11]
  ],
  [
    [0.460, 0.89],
    [0.621, 0.76],
    [0.567, 0.63],
    [0.446, 0.50],
    [0.623, 0.37],
    [0.587, 0.24],
    [0.468, 0.11]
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
  activeDayNumbers: Set<number>,
  latestDayNumber: number,
  canvasWidth: number,
  screenHeight: number,
  futurePeekRatio: number = FUTURE_PEEK_RATIO
): GeneratedWorld {
  const currentDay = Math.max(1, latestDayNumber);
  const rawTileHeight = canvasWidth * (1672 / 941);
  const chunkHeight = Math.round(PixelRatio.roundToNearestPixel(rawTileHeight));
  const overlap = Math.round(PixelRatio.roundToNearestPixel(canvasWidth * (56 / 941)));
  const effectiveHeight = chunkHeight - overlap;
  const futureZoneHeight = Math.round(PixelRatio.roundToNearestPixel(futurePeekRatio * screenHeight));

  const currentChunkIdx = Math.floor((currentDay - 1) / 7);
  const currentPointIdx = (currentDay - 1) % 7;
  const currentNormPt = CHUNK_POINTS[currentChunkIdx % CHUNK_POINTS.length][currentPointIdx];

  const currentDistFromBottom =
    (currentChunkIdx + 1) * effectiveHeight - Math.round(chunkHeight * currentNormPt[1]);
  const heightNeeded = currentDistFromBottom + futureZoneHeight;
  const totalHeight = Math.round(Math.max(screenHeight, heightNeeded));

  const chunks: ChunkSlice[] = [];
  let c = 0;
  while (true) {
    const tileBottom = totalHeight + overlap - c * effectiveHeight;
    if (tileBottom <= 0) break;
    const tileTop = tileBottom - chunkHeight;
    const containerTop = Math.max(0, tileTop);
    const containerBottom = Math.min(totalHeight, tileBottom);
    const containerHeight = Math.max(0, containerBottom - containerTop);
    const imageOffsetTop = tileTop - containerTop;

    chunks.push({
      id: `chunk_${c}`,
      chunkKey: CHUNK_KEYS[c % CHUNK_KEYS.length],
      top: containerTop,
      height: containerHeight,
      fullHeight: chunkHeight,
      width: canvasWidth,
      imageOffsetTop,
      isClipped: tileTop < 0 || tileBottom > totalHeight,
      isFlipped: false
    });

    c++;
  }

  const markers: MarkerPoint[] = [];
  const trailPoints: { x: number; y: number }[] = [];

  for (let i = 0; i < currentDay; i++) {
    const day = i + 1;
    const chunkIdx = Math.floor((day - 1) / 7);
    const pointIdx = (day - 1) % 7;
    const chunkTop = totalHeight - (chunkIdx + 1) * effectiveHeight;

    const basePt = CHUNK_POINTS[chunkIdx % CHUNK_POINTS.length][pointIdx];
    const x = Math.round(canvasWidth * basePt[0]);
    const y = Math.round(chunkTop + chunkHeight * basePt[1]);

    const isCurrent = day === currentDay;
    const isCompleted = day < currentDay;
    const isMilestone = day % 7 === 0 || day === 2;
    const hasActivity = activeDayNumbers.has(day);

    let markerType: MarkerPoint['markerType'] = 'locked';
    if (isCurrent) {
      markerType = 'current';
    } else if (hasActivity || isMilestone) {
      markerType = 'done';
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

  const currentDayY = markers[markers.length - 1]?.y ?? totalHeight - currentDistFromBottom;
  const overlayHeight = Math.max(0, currentDayY - 20);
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
