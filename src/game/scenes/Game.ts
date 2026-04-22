import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import { GridManager } from '../systems/GridManager';
import { TILE_COLORS, getLevelConfig } from '../config/levels';
import { Tile } from '../types';

export class Game extends Scene {
    camera: Phaser.Cameras.Scene2D.Camera;
    gridManager: GridManager;
    tileSprites: Map<string, Phaser.Physics.Arcade.Sprite> = new Map();

    // État du jeu
    score: number = 0;
    moves: number = 0;
    level: number = 1;
    targetScore: number = 1000;
    maxMoves: number = 25;
    gameActive: boolean = true;

    // UI
    scoreText: Phaser.GameObjects.Text;
    movesText: Phaser.GameObjects.Text;
    levelText: Phaser.GameObjects.Text;
    targetText: Phaser.GameObjects.Text;

    // Interaction
    selectedTile: { x: number; y: number } | null = null;
    isAnimating: boolean = false;

    constructor() {
        super('Game');
    }

    init(data: any) {
        this.level = data?.level || 1;
    }

    create() {
        this.camera = this.cameras.main;
        this.camera.setBackgroundColor(0x028af8);

        // Charger la config du niveau
        const levelConfig = getLevelConfig(this.level);
        this.targetScore = levelConfig.targetScore;
        this.maxMoves = levelConfig.maxMoves;
        this.moves = 0;
        this.score = 0;

        // Créer le GridManager
        this.gridManager = new GridManager(
            levelConfig.gridWidth,
            levelConfig.gridHeight,
            5, // 5 types de couleurs
            60,
            150,
            100
        );

        // Générer la grille
        this.gridManager.generateGrid();

        // Créer les sprites de tuiles
        this.createTileSprites();

        // Créer l'UI
        this.createUI();

        // Configuration des inputs
        this.input.on('pointerdown', this.handleTileClick, this);

        EventBus.emit('current-scene-ready', this);
    }

    private createUI() {
        const uiX = 50;

        // Niveau
        this.levelText = this.add.text(uiX, 20, `Level ${this.level}`, {
            fontFamily: 'Arial',
            fontSize: 24,
            color: '#ffffff',
        });

        // Score
        this.scoreText = this.add.text(uiX, 50, `Score: ${this.score}/${this.targetScore}`, {
            fontFamily: 'Arial',
            fontSize: 20,
            color: '#ffff00',
        });

        // Moves
        this.movesText = this.add.text(uiX, 80, `Moves: ${this.moves}/${this.maxMoves}`, {
            fontFamily: 'Arial',
            fontSize: 20,
            color: '#ffffff',
        });

        // Objectif
        this.targetText = this.add.text(uiX, 110, `Remaining: ${Math.max(0, this.targetScore - this.score)}`, {
            fontFamily: 'Arial',
            fontSize: 18,
            color: '#00ff00',
        });
    }

    private createTileSprites() {
        const grid = this.gridManager.getGrid();
        const props = this.gridManager.getProperties();

        for (let y = 0; y < grid.length; y++) {
            for (let x = 0; x < grid[y].length; x++) {
                const tile = grid[y][x];
                const pos = this.gridManager.getPixelPosition(x, y);

                const sprite = this.add.rectangle(
                    pos.x,
                    pos.y,
                    props.tileSize - 4,
                    props.tileSize - 4,
                    TILE_COLORS[tile.type]
                ) as any;
                sprite.setInteractive();
                sprite.setStrokeStyle(2, 0xffffff);

                this.tileSprites.set(`${x},${y}`, sprite);
                tile.sprite = sprite;
            }
        }
    }

    private handleTileClick(pointer: Phaser.Input.Pointer) {
        if (!this.gameActive || this.isAnimating) return;

        const gridPos = this.gridManager.getGridPosition(pointer.x, pointer.y);
        if (!gridPos) return;

        if (!this.selectedTile) {
            // Première sélection
            this.selectedTile = gridPos;
            this.highlightTile(gridPos.x, gridPos.y);
        } else {
            // Deuxième sélection
            const distance = Math.abs(this.selectedTile.x - gridPos.x) + Math.abs(this.selectedTile.y - gridPos.y);

            if (distance === 1) {
                // C'est un voisin - faire l'échange
                this.attemptSwap(this.selectedTile.x, this.selectedTile.y, gridPos.x, gridPos.y);
            } else if (this.selectedTile.x === gridPos.x && this.selectedTile.y === gridPos.y) {
                // Même tuile - désélectionner
                this.clearSelection();
            } else {
                // Pas un voisin - nouvelle sélection
                this.clearSelection();
                this.selectedTile = gridPos;
                this.highlightTile(gridPos.x, gridPos.y);
            }
        }
    }

    private highlightTile(x: number, y: number) {
        const sprite = this.tileSprites.get(`${x},${y}`);
        if (sprite) {
            sprite.setStrokeStyle(4, 0xffff00);
        }
    }

    private clearSelection() {
        if (this.selectedTile) {
            const sprite = this.tileSprites.get(`${this.selectedTile.x},${this.selectedTile.y}`);
            if (sprite) {
                sprite.setStrokeStyle(2, 0xffffff);
            }
        }
        this.selectedTile = null;
    }

    private async attemptSwap(x1: number, y1: number, x2: number, y2: number) {
        this.isAnimating = true;
        this.clearSelection();

        // Échanger les tuiles
        this.gridManager.swapTiles(x1, y1, x2, y2);

        // Animer le swap
        await this.animateSwap(x1, y1, x2, y2);

        // Vérifier les matches
        const matches = this.gridManager.findMatches();

        if (matches.length > 0) {
            // Il y a des matches!
            this.moves++;
            const points = this.gridManager.removeMatches(matches);
            this.score += points;

            // Animer la suppression
            await this.animateMatchRemoval(matches);

            // Appliquer la gravité
            while (this.gridManager.applyGravity()) {
                await this.animateGravity();
                const newMatches = this.gridManager.findMatches();
                if (newMatches.length > 0) {
                    const newPoints = this.gridManager.removeMatches(newMatches);
                    this.score += newPoints;
                    await this.animateMatchRemoval(newMatches);
                } else {
                    break;
                }
            }

            this.updateUI();

            // Vérifier la condition de victoire
            if (this.score >= this.targetScore) {
                this.gameActive = false;
                this.time.delayedCall(500, () => this.endLevel(true));
            }
        } else {
            // Pas de match - annuler le swap
            this.gridManager.swapTiles(x1, y1, x2, y2);
            await this.animateSwap(x2, y2, x1, y1);
        }

        this.isAnimating = false;

        // Vérifier la condition de défaite
        if (this.moves >= this.maxMoves && this.score < this.targetScore) {
            this.gameActive = false;
            this.time.delayedCall(500, () => this.endLevel(false));
        }
    }

    private animateSwap(x1: number, y1: number, x2: number, y2: number): Promise<void> {
        return new Promise((resolve) => {
            const sprite1 = this.tileSprites.get(`${x1},${y1}`);
            const sprite2 = this.tileSprites.get(`${x2},${y2}`);

            const pos1 = this.gridManager.getPixelPosition(x1, y1);
            const pos2 = this.gridManager.getPixelPosition(x2, y2);

            if (sprite1 && sprite2) {
                this.tweens.add({
                    targets: [sprite1, sprite2],
                    x: [pos2.x, pos1.x],
                    y: [pos2.y, pos1.y],
                    duration: 200,
                    onComplete: () => {
                        // Mettre à jour la map des sprites
                        this.tileSprites.delete(`${x1},${y1}`);
                        this.tileSprites.delete(`${x2},${y2}`);
                        this.tileSprites.set(`${x2},${y2}`, sprite1);
                        this.tileSprites.set(`${x1},${y1}`, sprite2);
                        resolve();
                    },
                });
            } else {
                resolve();
            }
        });
    }

    private animateMatchRemoval(matches: Tile[][]): Promise<void> {
        return new Promise((resolve) => {
            const targets: any[] = [];

            for (const match of matches) {
                for (const tile of match) {
                    const sprite = this.tileSprites.get(`${tile.x},${tile.y}`);
                    if (sprite) {
                        targets.push(sprite);
                    }
                }
            }

            if (targets.length > 0) {
                this.tweens.add({
                    targets,
                    alpha: 0,
                    scale: 0.5,
                    duration: 300,
                    onComplete: () => {
                        targets.forEach((t) => t.destroy());
                        resolve();
                    },
                });
            } else {
                resolve();
            }
        });
    }

    private animateGravity(): Promise<void> {
        return new Promise((resolve) => {
            const grid = this.gridManager.getGrid();
            const animations: any[] = [];

            for (let y = 0; y < grid.length; y++) {
                for (let x = 0; x < grid[y].length; x++) {
                    const sprite = this.tileSprites.get(`${x},${y}`);
                    if (sprite) {
                        const pos = this.gridManager.getPixelPosition(x, y);
                        animations.push({
                            targets: sprite,
                            x: pos.x,
                            y: pos.y,
                            duration: 200,
                        });
                    }
                }
            }

            if (animations.length > 0) {
                // Regénérer les sprites après la gravité
                this.tileSprites.clear();
                this.createTileSprites();

                this.time.delayedCall(250, resolve);
            } else {
                resolve();
            }
        });
    }

    private updateUI() {
        const remaining = Math.max(0, this.targetScore - this.score);
        this.scoreText.setText(`Score: ${this.score}/${this.targetScore}`);
        this.movesText.setText(`Moves: ${this.moves}/${this.maxMoves}`);
        this.targetText.setText(`Remaining: ${remaining}`);
    }

    private endLevel(won: boolean) {
        EventBus.emit('level-complete', {
            level: this.level,
            score: this.score,
            moves: this.moves,
            won,
        });

        if (won) {
            this.scene.start('GameOver', { level: this.level, won: true });
        } else {
            this.scene.start('GameOver', { level: this.level, won: false });
        }
    }
}
