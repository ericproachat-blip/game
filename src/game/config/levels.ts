import { LevelConfig } from '../types';

export const LEVELS: LevelConfig[] = [
    {
        level: 1,
        gridWidth: 6,
        gridHeight: 6,
        targetScore: 1000,
        maxMoves: 25,
    },
    {
        level: 2,
        gridWidth: 6,
        gridHeight: 6,
        targetScore: 1500,
        maxMoves: 22,
    },
    {
        level: 3,
        gridWidth: 7,
        gridHeight: 7,
        targetScore: 2000,
        maxMoves: 20,
    },
    {
        level: 4,
        gridWidth: 7,
        gridHeight: 7,
        targetScore: 2500,
        maxMoves: 18,
    },
    {
        level: 5,
        gridWidth: 8,
        gridHeight: 8,
        targetScore: 3000,
        maxMoves: 20,
    },
];

export function getLevelConfig(level: number): LevelConfig {
    if (level < 1) level = 1;
    if (level > LEVELS.length) level = LEVELS.length;
    return LEVELS[level - 1];
}

export const TILE_COLORS = [
    0xff0000, // Rouge
    0x00ff00, // Vert
    0x0000ff, // Bleu
    0xffff00, // Jaune
    0xff00ff, // Magenta
];
