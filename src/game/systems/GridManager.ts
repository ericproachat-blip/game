import { Tile, GameState } from '../types';

export class GridManager {
    private grid: Tile[][] = [];
    private gridWidth: number;
    private gridHeight: number;
    private tileTypes: number;
    private tileSize: number;
    private startX: number;
    private startY: number;

    constructor(
        gridWidth: number = 6,
        gridHeight: number = 6,
        tileTypes: number = 5,
        tileSize: number = 60,
        startX: number = 200,
        startY: number = 150
    ) {
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        this.tileTypes = tileTypes;
        this.tileSize = tileSize;
        this.startX = startX;
        this.startY = startY;
    }

    // Initialiser la grille avec des tuiles aléatoires
    generateGrid(): Tile[][] {
        this.grid = [];
        for (let y = 0; y < this.gridHeight; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.gridWidth; x++) {
                this.grid[y][x] = {
                    x,
                    y,
                    type: Math.floor(Math.random() * this.tileTypes),
                };
            }
        }
        // S'assurer qu'il n'y a pas de match initial
        this.removeInitialMatches();
        return this.grid;
    }

    private removeInitialMatches(): void {
        let hasMatches = true;
        while (hasMatches) {
            hasMatches = false;
            for (let y = 0; y < this.gridHeight; y++) {
                for (let x = 0; x < this.gridWidth; x++) {
                    if (this.hasMatchAt(x, y)) {
                        this.grid[y][x].type = Math.floor(Math.random() * this.tileTypes);
                        hasMatches = true;
                    }
                }
            }
        }
    }

    // Vérifier les matches horizontaux et verticaux
    findMatches(): Tile[][] {
        const matched: Tile[][] = [];
        const matchedSet = new Set<string>();

        // Vérifier les matches horizontaux
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth - 2; x++) {
                const type = this.grid[y][x].type;
                if (
                    type === this.grid[y][x + 1].type &&
                    type === this.grid[y][x + 2].type
                ) {
                    matched.push([
                        this.grid[y][x],
                        this.grid[y][x + 1],
                        this.grid[y][x + 2],
                    ]);
                    matchedSet.add(`${x},${y}`);
                    matchedSet.add(`${x + 1},${y}`);
                    matchedSet.add(`${x + 2},${y}`);
                }
            }
        }

        // Vérifier les matches verticaux
        for (let x = 0; x < this.gridWidth; x++) {
            for (let y = 0; y < this.gridHeight - 2; y++) {
                const type = this.grid[y][x].type;
                if (
                    type === this.grid[y + 1][x].type &&
                    type === this.grid[y + 2][x].type
                ) {
                    const key = `${x},${y}`;
                    if (!matchedSet.has(key)) {
                        matched.push([
                            this.grid[y][x],
                            this.grid[y + 1][x],
                            this.grid[y + 2][x],
                        ]);
                        matchedSet.add(key);
                        matchedSet.add(`${x},${y + 1}`);
                        matchedSet.add(`${x},${y + 2}`);
                    }
                }
            }
        }

        return matched;
    }

    // Vérifier s'il y a un match à une position donnée
    private hasMatchAt(x: number, y: number): boolean {
        const type = this.grid[y][x].type;

        // Vérifier horizontal
        if (
            x >= 2 &&
            this.grid[y][x - 1].type === type &&
            this.grid[y][x - 2].type === type
        )
            return true;
        if (
            x >= 1 &&
            x < this.gridWidth - 1 &&
            this.grid[y][x - 1].type === type &&
            this.grid[y][x + 1].type === type
        )
            return true;
        if (
            x < this.gridWidth - 2 &&
            this.grid[y][x + 1].type === type &&
            this.grid[y][x + 2].type === type
        )
            return true;

        // Vérifier vertical
        if (
            y >= 2 &&
            this.grid[y - 1][x].type === type &&
            this.grid[y - 2][x].type === type
        )
            return true;
        if (
            y >= 1 &&
            y < this.gridHeight - 1 &&
            this.grid[y - 1][x].type === type &&
            this.grid[y + 1][x].type === type
        )
            return true;
        if (
            y < this.gridHeight - 2 &&
            this.grid[y + 1][x].type === type &&
            this.grid[y + 2][x].type === type
        )
            return true;

        return false;
    }

    // Échanger deux tuiles
    swapTiles(x1: number, y1: number, x2: number, y2: number): boolean {
        // Vérifier que ce sont des voisins
        if (Math.abs(x1 - x2) + Math.abs(y1 - y2) !== 1) {
            return false;
        }

        [this.grid[y1][x1], this.grid[y2][x2]] = [
            this.grid[y2][x2],
            this.grid[y1][x1],
        ];
        return true;
    }

    // Supprimer les tuiles matchées et les remplacer
    removeMatches(matches: Tile[][]): number {
        const matchedSet = new Set<string>();
        let points = 0;

        // Marquer les tuiles à supprimer
        for (const match of matches) {
            points += match.length * 10; // 10 points par tuile
            for (const tile of match) {
                matchedSet.add(`${tile.x},${tile.y}`);
            }
        }

        // Supprimer les tuiles
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                if (matchedSet.has(`${x},${y}`)) {
                    this.grid[y][x].type = -1; // -1 = vide
                }
            }
        }

        return points;
    }

    // Appliquer la gravité (faire tomber les tuiles)
    applyGravity(): boolean {
        let moved = false;

        for (let x = 0; x < this.gridWidth; x++) {
            for (let y = this.gridHeight - 1; y >= 0; y--) {
                if (this.grid[y][x].type === -1) {
                    // Trouver la prochaine tuile non-vide au-dessus
                    for (let searchY = y - 1; searchY >= 0; searchY--) {
                        if (this.grid[searchY][x].type !== -1) {
                            [this.grid[y][x], this.grid[searchY][x]] = [
                                this.grid[searchY][x],
                                this.grid[y][x],
                            ];
                            moved = true;
                            break;
                        }
                    }
                }
            }
        }

        // Remplir les espaces vides avec de nouvelles tuiles
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                if (this.grid[y][x].type === -1) {
                    this.grid[y][x].type = Math.floor(Math.random() * this.tileTypes);
                    moved = true;
                }
            }
        }

        return moved;
    }

    // Obtenir la position en pixels d'une tuile
    getPixelPosition(gridX: number, gridY: number): { x: number; y: number } {
        return {
            x: this.startX + gridX * this.tileSize + this.tileSize / 2,
            y: this.startY + gridY * this.tileSize + this.tileSize / 2,
        };
    }

    // Obtenir la position de grille à partir des pixels
    getGridPosition(pixelX: number, pixelY: number): { x: number; y: number } | null {
        const x = Math.floor((pixelX - this.startX) / this.tileSize);
        const y = Math.floor((pixelY - this.startY) / this.tileSize);

        if (x >= 0 && x < this.gridWidth && y >= 0 && y < this.gridHeight) {
            return { x, y };
        }
        return null;
    }

    // Obtenir la grille actuelle
    getGrid(): Tile[][] {
        return this.grid;
    }

    // Obtenir les propriétés de la grille
    getProperties() {
        return {
            width: this.gridWidth,
            height: this.gridHeight,
            tileSize: this.tileSize,
            startX: this.startX,
            startY: this.startY,
        };
    }

    // Vérifier s'il y a des moves possibles
    hasAvailableMoves(): boolean {
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                // Vérifier swap à droite
                if (x < this.gridWidth - 1) {
                    this.swapTiles(x, y, x + 1, y);
                    const hasMatch =
                        this.findMatches().length > 0;
                    this.swapTiles(x, y, x + 1, y);
                    if (hasMatch) return true;
                }
                // Vérifier swap en bas
                if (y < this.gridHeight - 1) {
                    this.swapTiles(x, y, x, y + 1);
                    const hasMatch =
                        this.findMatches().length > 0;
                    this.swapTiles(x, y, x, y + 1);
                    if (hasMatch) return true;
                }
            }
        }
        return false;
    }
}
