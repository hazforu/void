
import type { ImageSourcePropType } from 'react-native';
import type { AtmosphereType } from '@/constants/GardenStore';

export const BG_W = 1122;
export const BG_H = 1402;

export const BG = {
  dry: require('@/assets/illustration/grow/bg/water_dry.webp'),
  half: require('@/assets/illustration/grow/bg/water_half.webp'),
  full: require('@/assets/illustration/grow/bg/water_full.webp')
};

export interface SpriteFrame {
  src: ImageSourcePropType;
  w: number;
  h: number;
  dw: number;
  gap: number;
  start: number;
}

export const SHADOW = require('@/assets/illustration/grow/ground/shadow_soft.webp');

export const TREE_POS = { x: 560, y: 872 };

export interface TreeStageConfig {
  id: string;
  name: string;
  minDays: number;
  subtitle: string;
}

export const TREE_STAGES: TreeStageConfig[] = [
  { id: 'seed', name: 'Seed', minDays: 1, subtitle: 'A quiet beginning in dark soil.' },
  { id: 'sprout', name: 'Sprout', minDays: 3, subtitle: 'Tender leaves reaching upward.' },
  { id: 'seedling', name: 'Seedling', minDays: 5, subtitle: 'Taking hold and steadying.' },
  { id: 'sapling', name: 'Sapling', minDays: 7, subtitle: 'Your garden is thriving.' },
  { id: 'young_sapling', name: 'Young Sapling', minDays: 14, subtitle: 'Branches spreading patiently.' },
  { id: 'young_tree', name: 'Young Tree', minDays: 30, subtitle: 'Deep roots and resilient branches.' },
  { id: 'thriving_tree', name: 'Thriving Tree', minDays: 60, subtitle: 'Broad leaves greeting every dawn.' },
  { id: 'mature_tree', name: 'Mature Tree', minDays: 90, subtitle: 'A sheltering canopy of calm.' },
  { id: 'flourishing_tree', name: 'Flourishing Tree', minDays: 180, subtitle: 'Full radiant botanical life.' }
];

export const TREE_DAYS = [1, 3, 5, 7, 14, 30, 60, 90, 180];
export const TREE_FRAMES: SpriteFrame[] = [
  { src: require('@/assets/illustration/grow/tree/seed_mound.webp'), w: 204, h: 131, dw: 125, gap: 0, start: 1.0 },
  { src: require('@/assets/illustration/grow/tree/tree_1.webp'), w: 369, h: 390, dw: 480, gap: 5, start: 0.85 },
  { src: require('@/assets/illustration/grow/tree/tree_2.webp'), w: 369, h: 390, dw: 480, gap: 5, start: 0.64 },
  { src: require('@/assets/illustration/grow/tree/tree_3.webp'), w: 369, h: 390, dw: 480, gap: 5, start: 0.6 },
  { src: require('@/assets/illustration/grow/tree/tree_4.webp'), w: 369, h: 390, dw: 480, gap: 5, start: 0.8 },
  { src: require('@/assets/illustration/grow/tree/tree_5.webp'), w: 369, h: 390, dw: 480, gap: 5, start: 0.9 },
  { src: require('@/assets/illustration/grow/tree/tree_6.webp'), w: 369, h: 390, dw: 480, gap: 5, start: 0.86 },
  { src: require('@/assets/illustration/grow/tree/tree_7.webp'), w: 369, h: 390, dw: 480, gap: 5, start: 0.92 },
  { src: require('@/assets/illustration/grow/tree/tree_8.webp'), w: 369, h: 390, dw: 480, gap: 5, start: 0.93 },
];

export type FlowerFamily = 'tulip' | 'chamomile' | 'daisy' | 'lavender';

export const FLOWER_FAMILY: Record<'white' | 'lavender' | 'daisy' | 'chamomile', FlowerFamily> = {"white": "tulip", "lavender": "lavender", "daisy": "daisy", "chamomile": "chamomile"};

export const FLOWER_CHECKINS = [0, 3, 7, 14, 21];
export const FLOWER_FRAMES: Record<FlowerFamily, SpriteFrame[]> = {
  tulip: [
  { src: require('@/assets/illustration/grow/flowers/tulip_1.webp'), w: 308, h: 621, dw: 124, gap: 6, start: 1.0 },
  { src: require('@/assets/illustration/grow/flowers/tulip_2.webp'), w: 308, h: 621, dw: 124, gap: 6, start: 0.6 },
  { src: require('@/assets/illustration/grow/flowers/tulip_3.webp'), w: 308, h: 621, dw: 124, gap: 6, start: 0.62 },
  { src: require('@/assets/illustration/grow/flowers/tulip_4.webp'), w: 308, h: 621, dw: 124, gap: 6, start: 0.92 },
  { src: require('@/assets/illustration/grow/flowers/tulip_5.webp'), w: 308, h: 621, dw: 124, gap: 6, start: 0.91 },
  ],
  chamomile: [
  { src: require('@/assets/illustration/grow/flowers/chamomile_1.webp'), w: 208, h: 300, dw: 128, gap: 5, start: 1.0 },
  { src: require('@/assets/illustration/grow/flowers/chamomile_2.webp'), w: 208, h: 300, dw: 128, gap: 5, start: 0.6 },
  { src: require('@/assets/illustration/grow/flowers/chamomile_3.webp'), w: 208, h: 300, dw: 128, gap: 5, start: 0.67 },
  { src: require('@/assets/illustration/grow/flowers/chamomile_4.webp'), w: 208, h: 300, dw: 128, gap: 5, start: 0.82 },
  { src: require('@/assets/illustration/grow/flowers/chamomile_5.webp'), w: 208, h: 300, dw: 128, gap: 5, start: 0.93 },
  ],
  daisy: [
  { src: require('@/assets/illustration/grow/flowers/daisy_1.webp'), w: 204, h: 312, dw: 124, gap: 5, start: 1.0 },
  { src: require('@/assets/illustration/grow/flowers/daisy_2.webp'), w: 204, h: 312, dw: 124, gap: 5, start: 0.6 },
  { src: require('@/assets/illustration/grow/flowers/daisy_3.webp'), w: 204, h: 312, dw: 124, gap: 5, start: 0.6 },
  { src: require('@/assets/illustration/grow/flowers/daisy_4.webp'), w: 204, h: 312, dw: 124, gap: 5, start: 0.82 },
  { src: require('@/assets/illustration/grow/flowers/daisy_5.webp'), w: 204, h: 312, dw: 124, gap: 5, start: 0.91 },
  ],
  lavender: [
  { src: require('@/assets/illustration/grow/flowers/lavender_1.webp'), w: 182, h: 322, dw: 110, gap: 5, start: 1.0 },
  { src: require('@/assets/illustration/grow/flowers/lavender_2.webp'), w: 182, h: 322, dw: 110, gap: 5, start: 0.6 },
  { src: require('@/assets/illustration/grow/flowers/lavender_3.webp'), w: 182, h: 322, dw: 110, gap: 5, start: 0.61 },
  { src: require('@/assets/illustration/grow/flowers/lavender_4.webp'), w: 182, h: 322, dw: 110, gap: 5, start: 0.84 },
  { src: require('@/assets/illustration/grow/flowers/lavender_5.webp'), w: 182, h: 322, dw: 110, gap: 5, start: 0.89 },
  ],
};

export const PATCHES = [{"x": 255, "y": 880}, {"x": 880, "y": 935}, {"x": 330, "y": 760}, {"x": 735, "y": 800}, {"x": 620, "y": 1010}, {"x": 1000, "y": 1050}] as const;

export const MEMBERS: ReadonlyArray<readonly [number, number, number, number]> = [[0, 0, 1.0, 0.0], [-50, 9, 0.84, 0.75], [52, 13, 0.92, 0.45]] as any;

export type TuftDef = readonly [keyof typeof GROUND, number, number, number, number];
export const TUFTS: ReadonlyArray<TuftDef> = [["grass_a", -78, 16, 96, 0], ["fern", 70, 12, 118, 0], ["grass_b", -22, 20, 58, 0], ["broadleaf", 36, 22, 74, 1], ["grass_b", -104, 6, 52, 1], ["grass_a", 104, 24, 84, 1]] as any;
export const TREE_TUFTS: ReadonlyArray<TuftDef> = [["grass_a", -150, 10, 120, 0], ["fern", 150, 6, 150, 0], ["grass_b", -60, 16, 66, 0], ["broadleaf", 70, 18, 84, 1], ["grass_b", -205, 4, 60, 1], ["grass_a", 215, 14, 110, 1]] as any;

export const GROUND = {
  grass_a: { src: require('@/assets/illustration/grow/ground/grass_a.webp'), w: 181, h: 143 },
  grass_b: { src: require('@/assets/illustration/grow/ground/grass_b.webp'), w: 126, h: 165 },
  fern: { src: require('@/assets/illustration/grow/ground/fern.webp'), w: 268, h: 227 },
  broadleaf: { src: require('@/assets/illustration/grow/ground/broadleaf.webp'), w: 171, h: 134 },
  bed_a: { src: require('@/assets/illustration/grow/ground/bed_a.webp'), w: 512, h: 296 },
  bed_b: { src: require('@/assets/illustration/grow/ground/bed_b.webp'), w: 459, h: 250 },
};

export const WATER_TASKS = [0, 1, 4, 8, 14, 20];
export const WATER_LEVELS = [0, 0.12, 0.35, 0.6, 0.85, 1];
export const STREAM_CLIP = "M945 512 L930 536 L898 564 L872 590 L864 628 L872 664 L916 690 L976 720 L1035 738 L1098 746 L1116 734 L1106 704 L1065 692 L1006 672 L992 642 L998 614 L982 586 L1018 552 L1012 522 L978 508 Z";
export const POND_CLIP = "M0 1102 L0 1194 L16 1198 L38 1218 L98 1232 L144 1256 L172 1281 L219 1285 L255 1299 L302 1290 L359 1298 L390 1273 L461 1264 L474 1258 L485 1234 L501 1219 L584 1197 L595 1183 L598 1121 L593 1112 L551 1100 L524 1111 L494 1109 L463 1087 L424 1088 L405 1080 L369 1077 L347 1081 L329 1092 L312 1093 L278 1073 L246 1076 L223 1064 L145 1075 L100 1066 L66 1082 L40 1108 Z";
export interface Streak { d: string; dash: number; gap: number; width: number; op: number; mult: number; phase: number; col: string }
export const STREAM_STREAKS: Streak[] = [
  { "d": "M948.0 528.0 Q975.0 533.0 1002.0 529.0", "dash": 12, "gap": 56, "width": 1.0, "op": 0.22, "mult": 1, "phase": 18, "col": "#E5F0FA" },
  { "d": "M906.0 566.0 Q940.0 572.0 976.0 564.0", "dash": 14, "gap": 68, "width": 1.05, "op": 0.24, "mult": 1, "phase": 46, "col": "#EEF6FF" },
  { "d": "M878.0 602.0 Q916.0 609.0 954.0 599.0", "dash": 14, "gap": 62, "width": 1.1, "op": 0.25, "mult": 1, "phase": 74, "col": "#E5F0FA" },
  { "d": "M872.0 642.0 Q900.0 648.0 930.0 642.0", "dash": 11, "gap": 58, "width": 1.0, "op": 0.22, "mult": 1, "phase": 31, "col": "#EEF6FF" },
  { "d": "M938.0 696.0 Q982.0 703.0 1024.0 696.0", "dash": 14, "gap": 66, "width": 1.1, "op": 0.24, "mult": 1, "phase": 59, "col": "#E5F0FA" },
  { "d": "M1012.0 726.0 Q1048.0 732.0 1086.0 725.0", "dash": 12, "gap": 60, "width": 1.0, "op": 0.20, "mult": 1, "phase": 85, "col": "#EEF6FF" }
];
export const POND_GLINTS: Streak[] = [{"d": "M-10.0 1095.0 Q60.0 1100.7 95.0 1101.9 Q130.0 1103.0 165.0 1101.7 Q200.0 1100.4 235.0 1097.5 Q270.0 1094.5 305.0 1091.7 Q340.0 1088.9 375.0 1088.0 Q410.0 1087.0 445.0 1088.5 Q480.0 1089.9 515.0 1092.9 Q550.0 1095.9 585.0 1098.6 L620.0 1101.3", "dash": 18, "gap": 70, "width": 1.0, "op": 0.34, "mult": 1, "phase": 147, "col": "#F2F8FF"}, {"d": "M-10.0 1126.7 Q60.0 1125.9 95.0 1123.4 Q130.0 1120.9 165.0 1117.8 Q200.0 1114.8 235.0 1113.0 Q270.0 1111.2 305.0 1111.8 Q340.0 1112.3 375.0 1114.9 Q410.0 1117.5 445.0 1120.6 Q480.0 1123.6 515.0 1125.3 Q550.0 1126.9 585.0 1126.1 L620.0 1125.4", "dash": 18, "gap": 90, "width": 1.2, "op": 0.28, "mult": 1, "phase": 88, "col": "#F2F8FF"}, {"d": "M-10.0 1147.1 Q60.0 1141.0 95.0 1138.5 Q130.0 1136.0 165.0 1135.7 Q200.0 1135.3 235.0 1137.3 Q270.0 1139.3 305.0 1142.4 Q340.0 1145.5 375.0 1147.8 Q410.0 1150.2 445.0 1150.4 Q480.0 1150.5 515.0 1148.4 Q550.0 1146.3 585.0 1143.2 L620.0 1140.1", "dash": 10, "gap": 90, "width": 1.3, "op": 0.32, "mult": 1, "phase": 126, "col": "#F2F8FF"}, {"d": "M-10.0 1161.5 Q60.0 1159.0 95.0 1160.2 Q130.0 1161.4 165.0 1164.2 Q200.0 1167.1 235.0 1170.0 Q270.0 1172.8 305.0 1173.9 Q340.0 1175.0 375.0 1173.6 Q410.0 1172.3 445.0 1169.4 Q480.0 1166.4 515.0 1163.6 Q550.0 1160.9 585.0 1160.0 L620.0 1159.0", "dash": 10, "gap": 70, "width": 1.6, "op": 0.23, "mult": 1, "phase": 63, "col": "#F2F8FF"}, {"d": "M-10.0 1183.9 Q60.0 1188.8 95.0 1191.9 Q130.0 1195.0 165.0 1196.8 Q200.0 1198.7 235.0 1198.3 Q270.0 1197.8 305.0 1195.3 Q340.0 1192.8 375.0 1189.7 Q410.0 1186.6 445.0 1184.9 Q480.0 1183.2 515.0 1183.8 Q550.0 1184.4 585.0 1187.0 L620.0 1189.7", "dash": 14, "gap": 90, "width": 1.7, "op": 0.3, "mult": 1, "phase": 42, "col": "#F2F8FF"}, {"d": "M-10.0 1216.7 Q60.0 1221.8 95.0 1222.3 Q130.0 1222.8 165.0 1220.9 Q200.0 1219.0 235.0 1215.9 Q270.0 1212.8 305.0 1210.4 Q340.0 1208.0 375.0 1207.7 Q410.0 1207.4 445.0 1209.4 Q480.0 1211.4 515.0 1214.5 Q550.0 1217.6 585.0 1219.9 L620.0 1222.2", "dash": 14, "gap": 90, "width": 1.4, "op": 0.38, "mult": 1, "phase": 110, "col": "#F2F8FF"}, {"d": "M-10.0 1247.0 Q60.0 1244.9 95.0 1242.0 Q130.0 1239.2 165.0 1236.3 Q200.0 1233.4 235.0 1232.2 Q270.0 1231.0 305.0 1232.2 Q340.0 1233.5 375.0 1236.4 Q410.0 1239.3 445.0 1242.1 Q480.0 1244.9 515.0 1246.0 Q550.0 1247.0 585.0 1245.6 L620.0 1244.2", "dash": 18, "gap": 90, "width": 1.6, "op": 0.4, "mult": 1, "phase": 97, "col": "#F2F8FF"}, {"d": "M-10.0 1265.6 Q60.0 1259.3 95.0 1257.3 Q130.0 1255.3 165.0 1255.7 Q200.0 1256.0 235.0 1258.4 Q270.0 1260.9 305.0 1264.0 Q340.0 1267.1 375.0 1268.9 Q410.0 1270.8 445.0 1270.3 Q480.0 1269.8 515.0 1267.2 Q550.0 1264.7 585.0 1261.6 L620.0 1258.5", "dash": 10, "gap": 70, "width": 1.1, "op": 0.23, "mult": 1, "phase": 59, "col": "#F2F8FF"}, {"d": "M-10.0 1280.4 Q60.0 1279.2 95.0 1280.9 Q130.0 1282.7 165.0 1285.8 Q200.0 1288.9 235.0 1291.4 Q270.0 1293.9 305.0 1294.3 Q340.0 1294.7 375.0 1292.8 Q410.0 1290.9 445.0 1287.8 Q480.0 1284.7 515.0 1282.3 Q550.0 1279.9 585.0 1279.7 L620.0 1279.4", "dash": 10, "gap": 90, "width": 1.7, "op": 0.24, "mult": 1, "phase": 72, "col": "#F2F8FF"}];

export const POND_RIPPLES: ReadonlyArray<readonly [number, number, number]> = [[150, 1150, 110], [300, 1130, 120], [430, 1170, 120], [210, 1230, 110], [350, 1225, 130], [480, 1235, 90], [90, 1210, 80], [520, 1130, 70], [260, 1170, 100]] as any;
export const STREAM_RIPPLES: ReadonlyArray<readonly [number, number, number]> = [
  [972, 530, 42],
  [938, 568, 48],
  [914, 606, 52],
  [898, 646, 40],
  [982, 698, 54],
  [1054, 728, 44]
] as any;

export interface AtmosConfig {
  tint: string; tintA: number; top: string; topA: number;
  sky: 'sun' | 'moon' | 'none'; sunX: number; sunY: number; sunSize: number; sunA: number;
  glow: string; glowA: number; fog: number; fireflies: number; butterflies: number;
}
export const ATMOS: Record<AtmosphereType, AtmosConfig> = {
  daylight: {"tint": "#FFF1CC", "tintA": 0.07, "top": "#BFD2E8", "topA": 0.1, "sky": "sun", "sunX": 640, "sunY": 110, "sunSize": 150, "sunA": 0.55, "glow": "#FFE7A8", "glowA": 0.3, "fog": 0.0, "fireflies": 0, "butterflies": 1},
  morning: {"tint": "#FFB87A", "tintA": 0.16, "top": "#F6C9A0", "topA": 0.2, "sky": "sun", "sunX": 500, "sunY": 205, "sunSize": 190, "sunA": 0.62, "glow": "#FFC98A", "glowA": 0.38, "fog": 0.1, "fireflies": 0, "butterflies": 1},
  sunset: {"tint": "#FF7A3C", "tintA": 0.24, "top": "#7A2E4A", "topA": 0.34, "sky": "sun", "sunX": 760, "sunY": 260, "sunSize": 230, "sunA": 0.7, "glow": "#FF9A4D", "glowA": 0.46, "fog": 0.06, "fireflies": 4, "butterflies": 0},
  moonlit: {"tint": "#0C1238", "tintA": 0.46, "top": "#1B1F5A", "topA": 0.3, "sky": "moon", "sunX": 640, "sunY": 120, "sunSize": 150, "sunA": 0.82, "glow": "#B9C8FF", "glowA": 0.4, "fog": 0.1, "fireflies": 8, "butterflies": 0},
  rainy: {"tint": "#31404F", "tintA": 0.34, "top": "#566676", "topA": 0.3, "sky": "none", "sunX": 640, "sunY": 110, "sunSize": 150, "sunA": 0, "glow": "#9FB2C4", "glowA": 0.0, "fog": 0.22, "fireflies": 0, "butterflies": 0},
};
