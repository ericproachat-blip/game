import { useRef, useEffect, useState } from 'react';
import { IRefPhaserGame, PhaserGame } from './PhaserGame';
import { EventBus } from './game/EventBus';

function App() {
    const phaserRef = useRef<IRefPhaserGame | null>(null);
    const [currentScene, setCurrentScene] = useState('MainMenu');
    const [levelInfo, setLevelInfo] = useState({ level: 1, score: 0, won: false });

    useEffect(() => {
        // Écouter les événements du jeu
        EventBus.on('level-complete', (data) => {
            setLevelInfo(data);
        });

        return () => {
            EventBus.removeAllListeners('level-complete');
        };
    }, []);

    // Obtenir la scène actuelle
    const handleCurrentScene = (scene: Phaser.Scene) => {
        setCurrentScene(scene.scene.key);
    };

    return (
        <div id="app" className="game-container">
            <PhaserGame ref={phaserRef} currentActiveScene={handleCurrentScene} />
            <div className="game-info">
                <h1>Match 3 Puzzle</h1>
                {currentScene === 'Game' && (
                    <div className="game-stats">
                        <p>Level: {levelInfo.level}</p>
                        <p>Current Scene: {currentScene}</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;
