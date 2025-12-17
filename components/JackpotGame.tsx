
import React, { useState, useEffect, useRef } from 'react';
import { soundManager } from '../SoundManager';

interface Props {
  onBack: () => void;
  initialScore: number;
}

const SYMBOLS = ['💰', '📄', '❌', '🍕', '🍺'];
const PROFIT_COMBO = ['💰', '💰', '💰'];
const DRAW_COMBO = ['📄', '📄', '📄'];

const JackpotGame: React.FC<Props> = ({ onBack, initialScore }) => {
  const [reels, setReels] = useState(['❓', '❓', '❓']);
  const [isSpinning, setIsSpinning] = useState(false);
  const [resultMessage, setResultMessage] = useState('INSIRA SUA FICHA');
  const [hasPlayed, setHasPlayed] = useState(false);
  const [finalMultiplier, setFinalMultiplier] = useState(1);

  const spinReels = () => {
    if (hasPlayed || isSpinning) return;
    
    setIsSpinning(true);
    setResultMessage('RODANDO...');
    soundManager.playSFX('shoot'); // Som de início

    const rand = Math.random();
    let outcome: 'PROFIT' | 'DRAW' | 'LOSS';

    if (rand < 0.20) {
      outcome = 'PROFIT';
    } else if (rand < 0.30) { // 0.20 + 0.10 = 0.30
      outcome = 'DRAW';
    } else {
      outcome = 'LOSS';
    }

    let finalReels: string[] = [];
    if (outcome === 'PROFIT') {
      finalReels = [...PROFIT_COMBO];
      setFinalMultiplier(3);
    } else if (outcome === 'DRAW') {
      finalReels = [...DRAW_COMBO];
      setFinalMultiplier(1);
    } else {
      // Garantir que não seja lucro nem empate
      do {
        finalReels = [
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        ];
      } while (
        (finalReels[0] === finalReels[1] && finalReels[1] === finalReels[2])
      );
      setFinalMultiplier(0);
    }

    // Animação visual dos reels
    let spinCounter = 0;
    const interval = setInterval(() => {
      setReels([
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
      ]);
      spinCounter++;
      
      if (spinCounter > 20) {
        clearInterval(interval);
        setReels(finalReels);
        setIsSpinning(false);
        setHasPlayed(true);
        
        if (outcome === 'PROFIT') {
          setResultMessage('JACKPOT! SALÁRIO TRIPICADO!');
          soundManager.playSFX('collect');
        } else if (outcome === 'DRAW') {
          setResultMessage('PAGAMENTO PADRÃO RECEBIDO.');
          soundManager.playSFX('hit');
        } else {
          setResultMessage('DEMITIDO E MULTADO! PERDEU TUDO.');
          soundManager.playSFX('explosion');
        }
      }
    }, 100);
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#1a1a1a] p-4 font-[VT323]">
      {/* Slot Machine Case */}
      <div className="bg-gray-800 border-8 border-yellow-600 p-8 rounded-lg shadow-[12px_12px_0px_0px_rgba(0,0,0,0.5)] max-w-md w-full flex flex-col items-center">
        <h2 className="text-4xl text-yellow-500 mb-8 border-b-4 border-yellow-500 pb-2 tracking-widest">KLABIN CASINO</h2>
        
        {/* Reels Window */}
        <div className="flex gap-4 bg-black border-4 border-gray-600 p-6 mb-8 rounded shadow-inner w-full justify-center">
          {reels.map((symbol, i) => (
            <div 
              key={i} 
              className="w-20 h-28 bg-white flex items-center justify-center text-5xl rounded border-b-8 border-gray-300 shadow-lg"
              style={{ transition: 'all 0.1s ease-in-out' }}
            >
              {symbol}
            </div>
          ))}
        </div>

        <div className={`text-2xl mb-8 text-center px-4 py-2 border-2 border-dashed ${hasPlayed ? 'border-white text-white' : 'border-yellow-500 text-yellow-500'} bg-black/50 w-full`}>
          {resultMessage}
        </div>

        {!hasPlayed ? (
          <button 
            onClick={spinReels}
            disabled={isSpinning}
            className={`pixel-btn bg-red-600 hover:bg-red-500 text-white text-3xl px-12 py-4 w-full ${isSpinning ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            PUXAR ALAVANCA
          </button>
        ) : (
          <div className="flex flex-col gap-4 w-full">
            <div className="text-xl text-center text-gray-400">
               PONTUAÇÃO FINAL: <span className="text-white">{Math.floor(initialScore * finalMultiplier)}</span>
            </div>
            <button 
              onClick={onBack}
              className="pixel-btn bg-blue-600 hover:bg-blue-500 text-white text-2xl px-8 py-3 w-full"
            >
              VOLTAR AO MENU
            </button>
          </div>
        )}
      </div>

      <div className="mt-12 grid grid-cols-3 gap-8 text-gray-500 text-sm opacity-50">
         <div className="flex flex-col items-center"><span>💰💰💰</span><span>3x LUCRO</span></div>
         <div className="flex flex-col items-center"><span>📄📄📄</span><span>1x EMPATE</span></div>
         <div className="flex flex-col items-center"><span>DIVERSOS</span><span>0x PERDA</span></div>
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
      `}</style>
    </div>
  );
};

export default JackpotGame;
