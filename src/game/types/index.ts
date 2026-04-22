// Types pour le jeu Match-3

export interface Tile {
    x: number;
    y: number;
    type: number; // 0-5 pour les couleurs
    sprite?: Phaser.Physics.Arcade.Sprite;
    matched?: boolean;
}

export interface GameState {
    score: number;
    moves: number;
    level: number;
    targetScore: number;
    gridWidth: number;
    gridHeight: number;
    tileTypes: number;
}

export interface LevelConfig {
    level: number;
    gridWidth: number;
    gridHeight: number;
    targetScore: number;
    maxMoves: number;
}
