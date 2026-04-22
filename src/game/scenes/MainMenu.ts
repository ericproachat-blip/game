import { GameObjects, Scene } from 'phaser';
import { EventBus } from '../EventBus';
import { LEVELS } from '../config/levels';

export class MainMenu extends Scene {
    background: GameObjects.Image;
    title: GameObjects.Text;
    levelButtons: GameObjects.Rectangle[] = [];

    constructor() {
        super('MainMenu');
    }

    create() {
        this.background = this.add.rectangle(512, 384, 1024, 768, 0x028af8);

        // Titre
        this.title = this.add.text(512, 80, 'MATCH 3 PUZZLE', {
            fontFamily: 'Arial Black',
            fontSize: 48,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 8,
            align: 'center',
        }).setOrigin(0.5).setDepth(100);

        // Soustitre
        this.add.text(512, 150, 'Select a Level', {
            fontFamily: 'Arial',
            fontSize: 24,
            color: '#ffff00',
            align: 'center',
        }).setOrigin(0.5).setDepth(100);

        // Créer les boutons des niveaux
        this.createLevelButtons();

        EventBus.emit('current-scene-ready', this);
    }

    private createLevelButtons() {
        const startX = 512;
        const startY = 300;
        const buttonWidth = 120;
        const buttonHeight = 60;
        const spacing = 150;

        for (let i = 0; i < LEVELS.length; i++) {
            const level = i + 1;
            const x = startX - (LEVELS.length - 1) * spacing / 2 + i * spacing;
            const y = startY;

            const button = this.add.rectangle(
                x,
                y,
                buttonWidth,
                buttonHeight,
                0x00aa00
            ).setInteractive();

            button.setStrokeStyle(3, 0xffffff);

            const text = this.add.text(x, y, `Level\n${level}`, {
                fontFamily: 'Arial',
                fontSize: 18,
                color: '#ffffff',
                align: 'center',
            }).setOrigin(0.5).setDepth(101);

            button.on('pointerover', () => {
                button.setFillStyle(0x00dd00);
                text.setFill('#ffff00');
            });

            button.on('pointerout', () => {
                button.setFillStyle(0x00aa00);
                text.setFill('#ffffff');
            });

            button.on('pointerdown', () => {
                this.startLevel(level);
            });

            this.levelButtons.push(button);
        }
    }

    private startLevel(level: number) {
        this.scene.start('Game', { level });
    }

    changeScene() {
        this.scene.start('Game', { level: 1 });
    }

    moveLogo(vueCallback: ({ x, y }: { x: number; y: number }) => void) {
        // Non utilisé dans la nouvelle version
    }
}
