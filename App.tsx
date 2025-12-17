
import React, { useState, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import CharacterSelect from './components/CharacterSelect';
import StageIntro from './components/StageIntro';
import { CharacterConfig, GameState } from './types';
import { soundManager } from './SoundManager';
import { STAGE_CONFIG } from './constants';

function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [character, setCharacter] = useState<CharacterConfig | null>(null);
  const [score, setScore] = useState(0);
  const [stage, setStage] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  // Music Management for Global States
  useEffect(() => {
     if (gameState === GameState.MENU || gameState === GameState.CHARACTER_SELECT || gameState === GameState.STAGE_INTRO) {
         soundManager.playBGM('menu'); // Música tensa de menu funciona bem para o briefing
     } else if (gameState === GameState.VICTORY) {
         soundManager.playBGM('victory');
     } else if (gameState === GameState.GAME_OVER) {
         soundManager.stopBGM();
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
      // Vai para o Lobby antes de jogar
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
        // Ao passar de fase, vai para o próximo Lobby
        setGameState(GameState.STAGE_INTRO);
      } else {
        setGameState(GameState.VICTORY);
      }
  };

  const handleRestart = () => {
     setStage(1);
     setScore(0);
     // Vai para o Lobby da fase 1 ao reiniciar
     setGameState(GameState.STAGE_INTRO);
  };

  const goToMenu = () => {
      setGameState(GameState.MENU);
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

      <div className="relative w-full max-w-[800px] aspect-[4/3]">
        
        {/* Main Menu */}
        {gameState === GameState.MENU && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 text-white font-[VT323]">
            <h1 className="text-6xl text-center text-yellow-500 mb-4 animate-bounce">
              KLABIN RIDERS
            </h1>
            <p className="text-2xl mb-8 tracking-widest text-gray-300">O TURNO DA JUSTIÇA</p>
            <button 
              onClick={() => setGameState(GameState.CHARACTER_SELECT)}
              className="px-8 py-4 bg-red-600 hover:bg-red-700 text-2xl border-4 border-white rounded animate-pulse"
            >
              INICIAR TURNO
            </button>
            <div className="mt-8 text-sm text-gray-500 text-center max-w-md">
                <p>Use WASD para mover. MOUSE para mirar e atirar.</p>
                <p>Klabin - Unidade Monte Alegre, Telêmaco Borba - PR</p>
            </div>
          </div>
        )}

        {/* Character Select */}
        {gameState === GameState.CHARACTER_SELECT && (
          <CharacterSelect onSelect={handleSelectCharacter} />
        )}

        {/* Stage Intro (Lobby) */}
        {gameState === GameState.STAGE_INTRO && (
            <StageIntro 
                stageConfig={STAGE_CONFIG[stage - 1]} 
                onStart={handleStartMission} 
            />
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
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/95 p-4 animate-fade-in">
              <div className="bg-[#fff8dc] text-black p-8 max-w-lg w-full text-center border-8 border-double border-[#8B4513] shadow-2xl relative transform rotate-1">
                  
                  {/* Decorative corner */}
                  <div className="absolute top-2 left-2 w-4 h-4 border-t-4 border-l-4 border-[#8B4513]"></div>
                  <div className="absolute top-2 right-2 w-4 h-4 border-t-4 border-r-4 border-[#8B4513]"></div>
                  <div className="absolute bottom-2 left-2 w-4 h-4 border-b-4 border-l-4 border-[#8B4513]"></div>
                  <div className="absolute bottom-2 right-2 w-4 h-4 border-b-4 border-r-4 border-[#8B4513]"></div>

                  {/* Klabin Logo Header */}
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
              
              <div className="flex gap-4 mt-8">
                <button 
                  onClick={handleRestart}
                  className="px-6 py-3 bg-green-600 hover:bg-green-700 border-2 border-white text-xl text-white font-[VT323]"
                >
                  NOVO TURNO
                </button>
                <button 
                  onClick={goToMenu}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 border-2 border-white text-xl text-white font-[VT323]"
                >
                  MENU PRINCIPAL
                </button>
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
                className="px-6 py-3 bg-green-600 hover:bg-green-700 border-2 border-white text-xl"
              >
                TENTAR NOVAMENTE
              </button>
              <button 
                onClick={goToMenu}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 border-2 border-white text-xl"
              >
                MENU PRINCIPAL
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
