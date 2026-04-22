import { Boot } from './scenes/Boot';
import { GameOver } from './scenes/GameOver';
import { Game as MainGame } from './scenes/Game';
import { MainMenu } from './scenes/MainMenu';
import { AUTO, Game, Scale } from 'phaser';
import { Preloader } from './scenes/Preloader';

// Fonction pour obtenir les dimensions du jeu selon la taille de l'écran
const getGameDimensions = () => {
    const container = document.getElementById('game-container');
    if (!container) {
        return { width: 1024, height: 768 };
    }

    const width = Math.min(window.innerWidth - 40, 1024);
    const height = Math.min(window.innerHeight - 40, 768);

    // Adapter les dimensions pour les petits écrans
    if (window.innerWidth <= 480) {
        return { width: Math.max(320, width), height: Math.max(480, height) };
    } else if (window.innerWidth <= 768) {
        return { width: Math.max(400, width), height: Math.max(600, height) };
    }

    return { width, height };
};

const dimensions = getGameDimensions();

//  Find out more information about the Game Config at:
//  https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Phaser.Types.Core.GameConfig = {
    type: AUTO,
    width: dimensions.width,
    height: dimensions.height,
    parent: 'game-container',
    backgroundColor: '#028af8',
    scale: {
        mode: Scale.FIT,
        autoCenter: Scale.CENTER_BOTH,
    },
    scene: [
        Boot,
        Preloader,
        MainMenu,
        MainGame,
        GameOver
    ]
};

const StartGame = (parent: string) => {

    return new Game({ ...config, parent });

}

export default StartGame;
