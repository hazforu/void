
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
export const STREAM_CLIP = "M860 483 L853 494 L856 509 L890 528 L905 548 L889 565 L864 564 L850 572 L851 618 L831 637 L833 655 L902 692 L956 696 L984 734 L1023 742 L1047 738 L1067 750 L1121 755 L1121 681 L1100 687 L1085 684 L1080 678 L1078 651 L1064 643 L1048 645 L1030 664 L1019 665 L1016 656 L1029 638 L1026 623 L1013 615 L991 616 L985 610 L997 599 L1037 586 L1047 575 L1045 556 L1030 542 L1027 517 L982 485 L970 485 L950 498 L940 498 L907 479 L874 478 Z";
export const POND_CLIP = "M0 1102 L0 1194 L16 1198 L38 1218 L98 1232 L144 1256 L172 1281 L219 1285 L255 1299 L302 1290 L359 1298 L390 1273 L461 1264 L474 1258 L485 1234 L501 1219 L584 1197 L595 1183 L598 1121 L593 1112 L551 1100 L524 1111 L494 1109 L463 1087 L424 1088 L405 1080 L369 1077 L347 1081 L329 1092 L312 1093 L278 1073 L246 1076 L223 1064 L145 1075 L100 1066 L66 1082 L40 1108 Z";
export interface Streak { d: string; dash: number; gap: number; width: number; op: number; mult: number; phase: number; col: string }
export const STREAM_STREAKS: Streak[] = [{"d": "M873.8 484.0 Q876.2 500.0 882.3 508.0 Q888.4 516.0 897.0 524.0 Q905.7 532.0 906.9 540.0 Q908.0 548.0 901.9 556.0 Q895.8 564.0 887.1 572.0 Q878.4 580.0 874.5 588.0 Q870.7 596.0 868.5 604.0 Q866.3 612.0 864.7 620.0 Q863.0 628.0 863.7 636.0 Q864.3 644.0 871.1 652.0 Q877.9 660.0 889.9 668.0 Q901.9 676.0 921.0 684.0 Q940.1 692.0 955.2 700.0 Q970.3 708.0 986.2 716.0 Q1002.1 724.0 1009.0 732.0 L1015.9 740.0", "dash": 20, "gap": 120, "width": 2.1, "op": 0.3, "mult": 2, "phase": 93, "col": "#C9DEF2"}, {"d": "M882.2 484.0 Q886.1 500.0 893.5 508.0 Q900.9 516.0 910.2 524.0 Q919.6 532.0 921.3 540.0 Q923.0 548.0 917.0 556.0 Q911.0 564.0 901.4 572.0 Q891.8 580.0 886.6 588.0 Q881.5 596.0 879.6 604.0 Q877.7 612.0 878.2 620.0 Q878.8 628.0 882.4 636.0 Q886.1 644.0 893.4 652.0 Q900.7 660.0 911.2 668.0 Q921.7 676.0 938.1 684.0 Q954.4 692.0 968.1 700.0 Q981.7 708.0 996.6 716.0 Q1011.6 724.0 1018.8 732.0 L1026.0 740.0", "dash": 20, "gap": 60, "width": 1.3, "op": 0.39, "mult": 3, "phase": 23, "col": "#C9DEF2"}, {"d": "M894.5 484.0 Q900.6 500.0 907.5 508.0 Q914.5 516.0 922.4 524.0 Q930.4 532.0 931.5 540.0 Q932.7 548.0 927.6 556.0 Q922.6 564.0 914.6 572.0 Q906.6 580.0 902.0 588.0 Q897.4 596.0 895.7 604.0 Q894.1 612.0 895.0 620.0 Q895.9 628.0 899.4 636.0 Q902.9 644.0 909.2 652.0 Q915.5 660.0 926.2 668.0 Q936.9 676.0 953.7 684.0 Q970.4 692.0 984.5 700.0 Q998.5 708.0 1012.0 716.0 Q1025.4 724.0 1031.2 732.0 L1037.0 740.0", "dash": 16, "gap": 78, "width": 2.1, "op": 0.44, "mult": 2, "phase": 147, "col": "#C9DEF2"}, {"d": "M905.4 484.0 Q912.9 500.0 920.0 508.0 Q927.2 516.0 934.6 524.0 Q942.1 532.0 943.3 540.0 Q944.5 548.0 940.3 556.0 Q936.1 564.0 928.7 572.0 Q921.4 580.0 916.4 588.0 Q911.4 596.0 909.8 604.0 Q908.2 612.0 910.1 620.0 Q911.9 628.0 916.6 636.0 Q921.2 644.0 927.4 652.0 Q933.7 660.0 944.1 668.0 Q954.6 676.0 970.4 684.0 Q986.3 692.0 999.8 700.0 Q1013.3 708.0 1025.3 716.0 Q1037.2 724.0 1042.2 732.0 L1047.2 740.0", "dash": 20, "gap": 60, "width": 2.0, "op": 0.32, "mult": 4, "phase": 36, "col": "#C9DEF2"}, {"d": "M917.7 484.0 Q926.7 500.0 933.3 508.0 Q940.0 516.0 946.2 524.0 Q952.5 532.0 953.6 540.0 Q954.6 548.0 951.6 556.0 Q948.5 564.0 942.8 572.0 Q937.0 580.0 932.2 588.0 Q927.4 596.0 925.6 604.0 Q923.8 612.0 926.0 620.0 Q928.1 628.0 932.8 636.0 Q937.4 644.0 943.3 652.0 Q949.1 660.0 960.1 668.0 Q971.0 676.0 987.1 684.0 Q1003.1 692.0 1016.7 700.0 Q1030.2 708.0 1040.3 716.0 Q1050.3 724.0 1053.9 732.0 L1057.5 740.0", "dash": 26, "gap": 78, "width": 1.3, "op": 0.43, "mult": 3, "phase": 95, "col": "#EEF6FF"}, {"d": "M926.3 484.0 Q935.9 500.0 943.6 508.0 Q951.2 516.0 958.4 524.0 Q965.7 532.0 967.8 540.0 Q969.8 548.0 967.4 556.0 Q965.0 564.0 958.3 572.0 Q951.7 580.0 945.0 588.0 Q938.4 596.0 936.4 604.0 Q934.3 612.0 938.3 620.0 Q942.3 628.0 950.2 636.0 Q958.1 644.0 965.2 652.0 Q972.4 660.0 982.5 668.0 Q992.5 676.0 1005.7 684.0 Q1018.9 692.0 1030.3 700.0 Q1041.8 708.0 1050.5 716.0 Q1059.2 724.0 1062.9 732.0 L1066.7 740.0", "dash": 16, "gap": 60, "width": 2.1, "op": 0.41, "mult": 4, "phase": 198, "col": "#EEF6FF"}, {"d": "M937.2 484.0 Q947.7 500.0 955.4 508.0 Q963.1 516.0 970.1 524.0 Q977.1 532.0 979.6 540.0 Q982.1 548.0 980.7 556.0 Q979.4 564.0 973.3 572.0 Q967.2 580.0 959.8 588.0 Q952.4 596.0 950.1 604.0 Q947.7 612.0 952.5 620.0 Q957.4 628.0 966.6 636.0 Q975.8 644.0 983.5 652.0 Q991.1 660.0 1001.3 668.0 Q1011.4 676.0 1023.5 684.0 Q1035.6 692.0 1046.1 700.0 Q1056.6 708.0 1063.5 716.0 Q1070.4 724.0 1073.3 732.0 L1076.3 740.0", "dash": 32, "gap": 96, "width": 1.6, "op": 0.49, "mult": 3, "phase": 20, "col": "#C9DEF2"}, {"d": "M946.9 484.0 Q958.3 500.0 966.6 508.0 Q974.8 516.0 982.1 524.0 Q989.4 532.0 992.6 540.0 Q995.7 548.0 995.2 556.0 Q994.6 564.0 988.4 572.0 Q982.2 580.0 973.6 588.0 Q965.0 596.0 962.4 604.0 Q959.8 612.0 966.0 620.0 Q972.2 628.0 983.7 636.0 Q995.2 644.0 1003.6 652.0 Q1012.0 660.0 1021.7 668.0 Q1031.4 676.0 1041.5 684.0 Q1051.6 692.0 1060.7 700.0 Q1069.8 708.0 1075.2 716.0 Q1080.5 724.0 1083.2 732.0 L1085.8 740.0", "dash": 32, "gap": 96, "width": 2.2, "op": 0.36, "mult": 2, "phase": 30, "col": "#C9DEF2"}, {"d": "M957.7 484.0 Q971.2 500.0 979.6 508.0 Q988.1 516.0 994.8 524.0 Q1001.4 532.0 1004.4 540.0 Q1007.3 548.0 1007.4 556.0 Q1007.4 564.0 1001.9 572.0 Q996.4 580.0 987.7 588.0 Q979.0 596.0 976.7 604.0 Q974.4 612.0 981.7 620.0 Q989.0 628.0 1001.4 636.0 Q1013.9 644.0 1021.8 652.0 Q1029.8 660.0 1039.0 668.0 Q1048.1 676.0 1057.5 684.0 Q1066.9 692.0 1075.8 700.0 Q1084.7 708.0 1088.7 716.0 Q1092.8 724.0 1094.7 732.0 L1096.5 740.0", "dash": 26, "gap": 78, "width": 2.5, "op": 0.39, "mult": 2, "phase": 195, "col": "#C9DEF2"}, {"d": "M967.8 484.0 Q981.7 500.0 990.0 508.0 Q998.3 516.0 1004.7 524.0 Q1011.1 532.0 1014.5 540.0 Q1017.9 548.0 1019.1 556.0 Q1020.4 564.0 1015.6 572.0 Q1010.7 580.0 1001.3 588.0 Q991.9 596.0 989.1 604.0 Q986.4 612.0 994.1 620.0 Q1001.9 628.0 1015.4 636.0 Q1028.9 644.0 1037.5 652.0 Q1046.0 660.0 1055.6 668.0 Q1065.1 676.0 1073.7 684.0 Q1082.3 692.0 1090.3 700.0 Q1098.3 708.0 1100.6 716.0 Q1102.8 724.0 1103.8 732.0 L1104.8 740.0", "dash": 26, "gap": 96, "width": 2.2, "op": 0.44, "mult": 4, "phase": 17, "col": "#EEF6FF"}];
export const STREAM_SHEEN: Streak[] = [{"d": "M892.0 484.0 Q897.5 500.0 904.1 508.0 Q910.8 516.0 918.7 524.0 Q926.6 532.0 927.8 540.0 Q929.0 548.0 923.9 556.0 Q918.9 564.0 911.0 572.0 Q903.1 580.0 898.6 588.0 Q894.2 596.0 892.4 604.0 Q890.5 612.0 890.9 620.0 Q891.3 628.0 894.2 636.0 Q897.0 644.0 903.4 652.0 Q909.8 660.0 920.9 668.0 Q932.0 676.0 949.3 684.0 Q966.6 692.0 980.9 700.0 Q995.1 708.0 1008.8 716.0 Q1022.4 724.0 1028.2 732.0 L1034.0 740.0", "dash": 70, "gap": 190, "width": 7, "op": 0.1, "mult": 2, "phase": 69, "col": "#FFFFFF"}, {"d": "M920.7 484.0 Q929.5 500.0 936.9 508.0 Q944.2 516.0 951.5 524.0 Q958.8 532.0 960.8 540.0 Q962.7 548.0 960.0 556.0 Q957.2 564.0 950.5 572.0 Q943.7 580.0 937.5 588.0 Q931.2 596.0 929.1 604.0 Q927.0 612.0 930.2 620.0 Q933.5 628.0 940.4 636.0 Q947.3 644.0 954.4 652.0 Q961.5 660.0 971.9 668.0 Q982.3 676.0 996.3 684.0 Q1010.3 692.0 1022.2 700.0 Q1034.2 708.0 1043.6 716.0 Q1053.0 724.0 1057.0 732.0 L1061.0 740.0", "dash": 70, "gap": 190, "width": 7, "op": 0.1, "mult": 2, "phase": 121, "col": "#FFFFFF"}, {"d": "M949.4 484.0 Q961.5 500.0 969.6 508.0 Q977.6 516.0 984.3 524.0 Q991.0 532.0 993.7 540.0 Q996.5 548.0 996.0 556.0 Q995.5 564.0 989.9 572.0 Q984.3 580.0 976.3 588.0 Q968.2 596.0 965.8 604.0 Q963.5 612.0 969.6 620.0 Q975.7 628.0 986.6 636.0 Q997.6 644.0 1005.4 652.0 Q1013.2 660.0 1022.9 668.0 Q1032.6 676.0 1043.3 684.0 Q1054.0 692.0 1063.6 700.0 Q1073.3 708.0 1078.4 716.0 Q1083.6 724.0 1085.8 732.0 L1088.0 740.0", "dash": 70, "gap": 190, "width": 7, "op": 0.1, "mult": 2, "phase": 178, "col": "#FFFFFF"}];
export const POND_GLINTS: Streak[] = [{"d": "M-10.0 1095.0 Q60.0 1100.7 95.0 1101.9 Q130.0 1103.0 165.0 1101.7 Q200.0 1100.4 235.0 1097.5 Q270.0 1094.5 305.0 1091.7 Q340.0 1088.9 375.0 1088.0 Q410.0 1087.0 445.0 1088.5 Q480.0 1089.9 515.0 1092.9 Q550.0 1095.9 585.0 1098.6 L620.0 1101.3", "dash": 18, "gap": 70, "width": 1.0, "op": 0.34, "mult": 1, "phase": 147, "col": "#F2F8FF"}, {"d": "M-10.0 1126.7 Q60.0 1125.9 95.0 1123.4 Q130.0 1120.9 165.0 1117.8 Q200.0 1114.8 235.0 1113.0 Q270.0 1111.2 305.0 1111.8 Q340.0 1112.3 375.0 1114.9 Q410.0 1117.5 445.0 1120.6 Q480.0 1123.6 515.0 1125.3 Q550.0 1126.9 585.0 1126.1 L620.0 1125.4", "dash": 18, "gap": 90, "width": 1.2, "op": 0.28, "mult": 1, "phase": 88, "col": "#F2F8FF"}, {"d": "M-10.0 1147.1 Q60.0 1141.0 95.0 1138.5 Q130.0 1136.0 165.0 1135.7 Q200.0 1135.3 235.0 1137.3 Q270.0 1139.3 305.0 1142.4 Q340.0 1145.5 375.0 1147.8 Q410.0 1150.2 445.0 1150.4 Q480.0 1150.5 515.0 1148.4 Q550.0 1146.3 585.0 1143.2 L620.0 1140.1", "dash": 10, "gap": 90, "width": 1.3, "op": 0.32, "mult": 1, "phase": 126, "col": "#F2F8FF"}, {"d": "M-10.0 1161.5 Q60.0 1159.0 95.0 1160.2 Q130.0 1161.4 165.0 1164.2 Q200.0 1167.1 235.0 1170.0 Q270.0 1172.8 305.0 1173.9 Q340.0 1175.0 375.0 1173.6 Q410.0 1172.3 445.0 1169.4 Q480.0 1166.4 515.0 1163.6 Q550.0 1160.9 585.0 1160.0 L620.0 1159.0", "dash": 10, "gap": 70, "width": 1.6, "op": 0.23, "mult": 1, "phase": 63, "col": "#F2F8FF"}, {"d": "M-10.0 1183.9 Q60.0 1188.8 95.0 1191.9 Q130.0 1195.0 165.0 1196.8 Q200.0 1198.7 235.0 1198.3 Q270.0 1197.8 305.0 1195.3 Q340.0 1192.8 375.0 1189.7 Q410.0 1186.6 445.0 1184.9 Q480.0 1183.2 515.0 1183.8 Q550.0 1184.4 585.0 1187.0 L620.0 1189.7", "dash": 14, "gap": 90, "width": 1.7, "op": 0.3, "mult": 1, "phase": 42, "col": "#F2F8FF"}, {"d": "M-10.0 1216.7 Q60.0 1221.8 95.0 1222.3 Q130.0 1222.8 165.0 1220.9 Q200.0 1219.0 235.0 1215.9 Q270.0 1212.8 305.0 1210.4 Q340.0 1208.0 375.0 1207.7 Q410.0 1207.4 445.0 1209.4 Q480.0 1211.4 515.0 1214.5 Q550.0 1217.6 585.0 1219.9 L620.0 1222.2", "dash": 14, "gap": 90, "width": 1.4, "op": 0.38, "mult": 1, "phase": 110, "col": "#F2F8FF"}, {"d": "M-10.0 1247.0 Q60.0 1244.9 95.0 1242.0 Q130.0 1239.2 165.0 1236.3 Q200.0 1233.4 235.0 1232.2 Q270.0 1231.0 305.0 1232.2 Q340.0 1233.5 375.0 1236.4 Q410.0 1239.3 445.0 1242.1 Q480.0 1244.9 515.0 1246.0 Q550.0 1247.0 585.0 1245.6 L620.0 1244.2", "dash": 18, "gap": 90, "width": 1.6, "op": 0.4, "mult": 1, "phase": 97, "col": "#F2F8FF"}, {"d": "M-10.0 1265.6 Q60.0 1259.3 95.0 1257.3 Q130.0 1255.3 165.0 1255.7 Q200.0 1256.0 235.0 1258.4 Q270.0 1260.9 305.0 1264.0 Q340.0 1267.1 375.0 1268.9 Q410.0 1270.8 445.0 1270.3 Q480.0 1269.8 515.0 1267.2 Q550.0 1264.7 585.0 1261.6 L620.0 1258.5", "dash": 10, "gap": 70, "width": 1.1, "op": 0.23, "mult": 1, "phase": 59, "col": "#F2F8FF"}, {"d": "M-10.0 1280.4 Q60.0 1279.2 95.0 1280.9 Q130.0 1282.7 165.0 1285.8 Q200.0 1288.9 235.0 1291.4 Q270.0 1293.9 305.0 1294.3 Q340.0 1294.7 375.0 1292.8 Q410.0 1290.9 445.0 1287.8 Q480.0 1284.7 515.0 1282.3 Q550.0 1279.9 585.0 1279.7 L620.0 1279.4", "dash": 10, "gap": 90, "width": 1.7, "op": 0.24, "mult": 1, "phase": 72, "col": "#F2F8FF"}];

export const POND_RIPPLES: ReadonlyArray<readonly [number, number, number]> = [[150, 1150, 110], [300, 1130, 120], [430, 1170, 120], [210, 1230, 110], [350, 1225, 130], [480, 1235, 90], [90, 1210, 80], [520, 1130, 70], [260, 1170, 100]] as any;
export const STREAM_RIPPLES: ReadonlyArray<readonly [number, number, number]> = [[930, 520, 46], [950, 575, 54], [945, 640, 60], [990, 690, 60], [1050, 725, 50], [920, 610, 44], [1000, 660, 52]] as any;
export const POND_BOX = { x: 0, y: 1060, w: 610, h: 250 };
export const STREAM_BOX = { x: 830, y: 480, w: 292, h: 320 };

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
