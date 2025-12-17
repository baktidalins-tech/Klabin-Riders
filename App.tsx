
import React, { useState, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import CharacterSelect from './components/CharacterSelect';
import StageIntro from './components/StageIntro';
import JackpotGame from './components/JackpotGame';
import RaceIntro from './components/RaceIntro';
import { CharacterConfig, GameState } from './types';
import { soundManager } from './SoundManager';
import { STAGE_CONFIG } from './constants';

function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [character, setCharacter] = useState<CharacterConfig | null>(null);
  const [score, setScore] = useState(0);
  const [stage, setStage] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Music Management for Global States
  useEffect(() => {
     if (gameState === GameState.MENU || gameState === GameState.CHARACTER_SELECT || gameState === GameState.STAGE_INTRO || gameState === GameState.RACE_INTRO) {
         soundManager.playBGM('menu'); 
     } else if (gameState === GameState.VICTORY) {
         soundManager.playBGM('victory');
     } else if (gameState === GameState.GAME_OVER) {
         soundManager.stopBGM();
     } else if (gameState === GameState.JACKPOT) {
         soundManager.playBGM('menu');
     }
  }, [gameState]);

  const toggleMute = () => {
      const muted = soundManager.toggleMute();
      setIsMuted(muted);
  };

  const handleSelectCharacter = (char: CharacterConfig) => {
      setCharacter(char);
      setScore(0);
      setStage(1);
      // Inicia a corrida de introdução se for a fase 1
      setGameState(GameState.RACE_INTRO);
  };

  const handleRaceComplete = () => {
      setGameState(GameState.STAGE_INTRO);
  };

  const handleStartMission = () => {
      setGameState(GameState.PLAYING);
  };

  const handleGameOver = (finalScore: number, win: boolean) => {
    setScore(finalScore);
    setGameState(win ? GameState.VICTORY : GameState.GAME_OVER);
  };

  const handleStageClear = (currentScore: number) => {
      setScore(currentScore);
      if (stage < 3) {
        setStage(prev => prev + 1);
        setGameState(GameState.STAGE_INTRO);
      } else {
        setGameState(GameState.VICTORY);
      }
  };

  const handleRestart = () => {
     setStage(1);
     setScore(0);
     setGameState(GameState.STAGE_INTRO);
  };

  const goToMenu = () => {
      setGameState(GameState.MENU);
  };

  const goToJackpot = () => {
      setGameState(GameState.JACKPOT);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      
      {/* MUTE BUTTON */}
      <button 
        onClick={toggleMute}
        className="fixed top-4 right-4 z-50 bg-gray-800 text-white p-3 rounded-full border-2 border-yellow-500 hover:bg-gray-700 shadow-lg font-[VT323] text-xl w-12 h-12 flex items-center justify-center"
      >
        {isMuted ? "🔇" : "🔊"}
      </button>

      <div className="relative w-full max-w-[800px] aspect-[4/3] bg-black shadow-2xl overflow-hidden rounded-lg border-4 border-gray-800">
        
        {/* Main Menu */}
        {gameState === GameState.MENU && (
          <div className="absolute inset-0 z-10 flex flex-col font-[VT323] overflow-hidden">
            
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <img 
                    src="https://i.ibb.co/DHjJKQdn/Screenshot-5.png" 
                    alt="Background" 
                    className="w-full h-full object-cover"
                />
            </div>

            {/* CRT/Scanline Effect Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.05)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] z-0 bg-[length:100%_4px,3px_100%] pointer-events-none"></div>

            {/* Content Area - Bottom Right Group */}
            <div className="absolute bottom-10 right-10 flex flex-col gap-3 items-end z-20">
                <button 
                  onClick={() => setGameState(GameState.CHARACTER_SELECT)}
                  className="pixel-btn bg-red-600 hover:bg-red-500 text-white text-2xl px-8 py-2 w-40"
                >
                  START
                </button>

                <button 
                  onClick={() => setShowSettings(true)}
                  className="pixel-btn bg-gray-700 hover:bg-gray-600 text-white text-xl px-8 py-2 w-40"
                >
                  SETTINGS
                </button>
            </div>

            {/* Settings Modal */}
            {showSettings && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                <div className="bg-gray-800 border-4 border-yellow-500 p-8 max-w-sm w-full relative shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <h3 className="text-3xl text-yellow-500 mb-6 text-center border-b-2 border-yellow-500 pb-2">COMANDOS</h3>
                  
                  <div className="space-y-4 text-xl text-white mb-8">
                    <div className="flex justify-between">
                      <span className="text-gray-400">MIRAR/ATIRAR:</span>
                      <span className="text-yellow-400">MOUSE</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">MOVIMENTAÇÃO:</span>
                      <span className="text-yellow-400">A, D</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">PULAR:</span>
                      <span className="text-yellow-400">ESPAÇO</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => setShowSettings(false)}
                    className="pixel-btn bg-red-600 hover:bg-red-500 text-white text-xl w-full py-2"
                  >
                    VOLTAR
                  </button>
                </div>
              </div>
            )}

            <div className="absolute bottom-2 left-4 text-[10px] text-gray-500 font-mono opacity-50">
                V.4.0.0 // KLABIN S.A.
            </div>
          </div>
        )}

        {/* Character Select */}
        {gameState === GameState.CHARACTER_SELECT && (
          <CharacterSelect onSelect={handleSelectCharacter} />
        )}

        {/* Race Intro Stage */}
        {gameState === GameState.RACE_INTRO && (
          <RaceIntro onComplete={handleRaceComplete} />
        )}

        {/* Stage Intro (Lobby) */}
        {gameState === GameState.STAGE_INTRO && (
            <StageIntro 
                stageConfig={STAGE_CONFIG[stage - 1]} 
                onStart={handleStartMission} 
            />
        )}

        {/* Jackpot Mini-game */}
        {gameState === GameState.JACKPOT && (
           <JackpotGame onBack={goToMenu} initialScore={score} />
        )}

        {/* Game Canvas */}
        <GameCanvas 
          gameState={gameState} 
          character={character} 
          stage={stage}
          score={score}
          onGameOver={handleGameOver}
          onStageClear={handleStageClear}
        />

        {/* Victory Screen (Diploma) */}
        {gameState === GameState.VICTORY && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/95 p-4 animate-fade-in font-[VT323] overflow-y-auto">
              <div className="bg-[#fff8dc] text-black p-8 max-w-lg w-full text-center border-8 border-double border-[#8B4513] shadow-2xl relative transform rotate-1 my-4">
                  
                  <div className="absolute top-2 left-2 w-4 h-4 border-t-4 border-l-4 border-[#8B4513]"></div>
                  <div className="absolute top-2 right-2 w-4 h-4 border-t-4 border-r-4 border-[#8B4513]"></div>
                  <div className="absolute bottom-2 left-2 w-4 h-4 border-b-4 border-l-4 border-[#8B4513]"></div>
                  <div className="absolute bottom-2 right-2 w-4 h-4 border-b-4 border-r-4 border-[#8B4513]"></div>

                  <div className="flex justify-center mb-4">
                      <div className="w-16 h-16 bg-[#008a3c] transform rotate-45 flex items-center justify-center shadow-lg">
                          <span className="text-white font-bold text-4xl transform -rotate-45 font-sans">K</span>
                      </div>
                  </div>

                  <div className="border-b-2 border-[#8B4513] mb-6 pb-2">
                       <h2 className="text-4xl text-[#8B4513] font-bold uppercase tracking-widest font-serif">Certificado de Aprovação</h2>
                  </div>
                  
                  <p className="text-xl font-serif mb-4 italic">Conferido ao funcionário:</p>
                  <h3 className="text-4xl text-[#b91c1c] font-bold mb-6 underline decoration-wavy font-[VT323]">{character?.name || "Peão"}</h3>
                  
                  <p className="text-2xl font-bold font-serif leading-relaxed mb-8">
                      "Parabéns, você agora é um peão da Klabin."
                  </p>
                  
                  <div className="flex justify-between items-end mt-8 px-4">
                      <div className="flex flex-col items-center">
                          <div className="w-24 border-b border-black mb-1"></div>
                          <span className="text-[#8B4513] font-bold text-sm uppercase">RH Unidade Monte Alegre</span>
                      </div>
                       <div className="flex flex-col items-center">
                          <div className="w-20 h-20 border-4 border-red-700 rounded-full flex items-center justify-center text-red-700 font-bold rotate-[-15deg] mb-2 opacity-80 border-double">
                              <span className="text-sm font-black uppercase">Aprovado</span>
                          </div>
                      </div>
                  </div>
              </div>
              
              <div className="flex flex-col gap-4 mt-4 w-full max-w-lg">
                <button 
                  onClick={goToJackpot}
                  className="pixel-btn bg-yellow-600 hover:bg-yellow-500 text-2xl text-white px-6 py-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                >
                  💰 RECEBER PRIMEIRO SALÁRIO 💰
                </button>
                <div className="flex gap-4">
                    <button 
                        onClick={handleRestart}
                        className="pixel-btn bg-green-600 hover:bg-green-700 text-xl text-white px-6 py-3 flex-1"
                    >
                        NOVO TURNO
                    </button>
                    <button 
                        onClick={goToMenu}
                        className="pixel-btn bg-blue-600 hover:bg-blue-700 text-xl text-white px-6 py-3 flex-1"
                    >
                        MENU PRINCIPAL
                    </button>
                </div>
              </div>
          </div>
        )}

        {/* Game Over Screen */}
        {gameState === GameState.GAME_OVER && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/90 text-white font-[VT323]">
            <h2 className="text-6xl mb-4 text-red-500 animate-pulse">
              DEMITIDO!
            </h2>
            <p className="text-3xl mb-8">Pontuação Final: {score}</p>
            <p className="text-xl text-gray-400 mb-8">Klabin - Segurança no Trabalho é prioridade!</p>
            <div className="flex gap-4">
              <button 
                onClick={handleRestart}
                className="pixel-btn bg-green-600 hover:bg-green-700 text-xl px-6 py-3"
              >
                TENTAR NOVAMENTE
              </button>
              <button 
                onClick={goToMenu}
                className="pixel-btn bg-blue-600 hover:bg-blue-700 text-xl px-6 py-3"
              >
                MENU PRINCIPAL
              </button>
            </div>
          </div>
        )}
      </div>
      
      <style>{`
        .pixel-btn {
          position: relative;
          border: 4px solid black;
          box-shadow: 4px 4px 0px 0px rgba(0,0,0,1);
          transition: all 0.1s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-shadow: 2px 2px 0px rgba(0,0,0,0.5);
        }
        .pixel-btn:active {
          transform: translate(2px, 2px);
          box-shadow: 2px 2px 0px 0px rgba(0,0,0,1);
        }
        .pixel-btn:hover {
          filter: brightness(1.1);
        }
      `}</style>
    </div>
  );
}

export default App;
