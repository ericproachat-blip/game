import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import { LEVELS } from '../config/levels';

export class GameOver extends Scene {
    camera: Phaser.Cameras.Scene2D.Camera;
    level: number = 1;
    won: boolean = false;

    constructor() {
        super('GameOver');
    }

    init(data: any) {
        this.level = data?.level || 1;
        this.won = data?.won || false;
    }

    create() {
        this.camera = this.cameras.main;

        if (this.won) {
            this.camera.setBackgroundColor(0x00aa00);
        } else {
            this.camera.setBackgroundColor(0xaa0000);
        }

        // Titre
        const titleText = this.won ? 'Level Complete!' : 'Game Over';
        const titleColor = this.won ? '#00ff00' : '#ffffff';

        this.add.text(512, 150, titleText, {
            fontFamily: 'Arial Black',
            fontSize: 64,
            color: titleColor,
            stroke: '#000000',
            strokeThickness: 8,
            align: 'center',
        }).setOrigin(0.5).setDepth(100);

        // Message
        const message = this.won 
            ? `You completed Level ${this.level}!`
            : `Failed Level ${this.level}`;
        
        this.add.text(512, 250, message, {
            fontFamily: 'Arial',
            fontSize: 32,
            color: '#ffffff',
            align: 'center',
        }).setOrigin(0.5).setDepth(100);

        // Boutons
        const buttonY = 450;
        const buttonSpacing = 250;

        // Bouton Menu
        const menuButton = this.add.rectangle(
            512 - buttonSpacing / 2,
            buttonY,
            150,
            60,
            0x0066aa
        ).setInteractive();
        menuButton.setStrokeStyle(3, 0xffffff);

        const menuText = this.add.text(
            512 - buttonSpacing / 2,
            buttonY,
            'Main Menu',
            {
                fontFamily: 'Arial',
                fontSize: 18,
                color: '#ffffff',
                align: 'center',
            }
        ).setOrigin(0.5).setDepth(101);

        menuButton.on('pointerover', () => {
            menuButton.setFillStyle(0x0088dd);
            menuText.setFill('#ffff00');
        });
        menuButton.on('pointerout', () => {
            menuButton.setFillStyle(0x0066aa);
            menuText.setFill('#ffffff');
        });
        menuButton.on('pointerdown', () => {
            this.scene.start('MainMenu');
        });

        // Bouton Retry/Next
        const nextLevel = this.level + 1;
        const hasNextLevel = nextLevel <= LEVELS.length;
        const nextButtonText = this.won && hasNextLevel ? 'Next Level' : 'Retry';
        const nextButtonX = 512 + buttonSpacing / 2;

        const nextButton = this.add.rectangle(
            nextButtonX,
            buttonY,
            150,
            60,
            this.won && hasNextLevel ? 0x00aa00 : 0xaa6600
        ).setInteractive();
        nextButton.setStrokeStyle(3, 0xffffff);

        const nextText = this.add.text(
            nextButtonX,
            buttonY,
            nextButtonText,
            {
                fontFamily: 'Arial',
                fontSize: 18,
                color: '#ffffff',
                align: 'center',
            }
        ).setOrigin(0.5).setDepth(101);

        nextButton.on('pointerover', () => {
            nextButton.setFillStyle(this.won && hasNextLevel ? 0x00dd00 : 0xdd8800);
            nextText.setFill('#ffff00');
        });
        nextButton.on('pointerout', () => {
            nextButton.setFillStyle(
                this.won && hasNextLevel ? 0x00aa00 : 0xaa6600
            );
            nextText.setFill('#ffffff');
        });
        nextButton.on('pointerdown', () => {
            if (this.won && hasNextLevel) {
                this.scene.start('Game', { level: nextLevel });
            } else {
                this.scene.start('Game', { level: this.level });
            }
        });

        EventBus.emit('current-scene-ready', this);
    }

    changeScene() {
        this.scene.start('MainMenu');
    }
}
