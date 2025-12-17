
import React from 'react';
import { StageConfigType } from '../types';

interface Props {
  stageConfig: StageConfigType;
  onStart: () => void;
}

const StageIntro: React.FC<Props> = ({ stageConfig, onStart }) => {
  return (
    <div className="absolute inset-0 bg-black flex flex-col items-center justify-center p-4 z-50">
      
      {/* Pasta/Dossier Container */}
      <div className="bg-[#f4e4bc] w-full max-w-4xl h-[90%] relative rounded-sm shadow-2xl p-8 flex flex-col md:flex-row gap-8 border-4 border-[#8B4513] transform rotate-1">
        
        {/* Label "CONFIDENCIAL" */}
        <div className="absolute top-4 right-4 border-4 border-red-700 text-red-700 px-4 py-1 font-bold text-xl uppercase transform -rotate-12 opacity-80 font-[VT323]">
          CONFIDENCIAL
        </div>

        {/* Left Side: Photo */}
        <div className="flex-1 flex flex-col items-center justify-center border-b-2 md:border-b-0 md:border-r-2 border-[#8B4513] p-4 border-dashed">
            <div className="bg-white p-2 shadow-lg transform -rotate-2 w-full max-w-sm">
                <div className="w-full aspect-video bg-gray-200 overflow-hidden relative">
                    <img 
                        src={stageConfig.lobbyImageUrl} 
                        alt={stageConfig.name} 
                        className="w-full h-full object-cover grayscale contrast-125 hover:grayscale-0 transition-all duration-500"
                    />
                    {/* Scanlines overlay effect */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_4px,3px_100%] pointer-events-none"></div>
                </div>
                <p className="text-center font-serif text-sm mt-2 italic text-gray-600">Fig. 1: {stageConfig.name}</p>
            </div>
        </div>

        {/* Right Side: Briefing Text */}
        <div className="flex-1 flex flex-col justify-between p-2 font-[VT323]">
            <div>
                <h2 className="text-3xl md:text-5xl font-bold text-[#2c1810] mb-2 uppercase border-b-4 border-[#2c1810] inline-block">
                    MISSÃO: FASE {stageConfig.id}
                </h2>
                <h3 className="text-xl md:text-2xl text-[#5d4037] mb-6 uppercase tracking-widest">
                    {stageConfig.name}
                </h3>
                
                <div className="bg-[#fff9e6] p-4 border border-[#d7ccc8] shadow-inner text-lg md:text-2xl text-[#3e2723] leading-relaxed font-serif relative">
                    {/* Typewriter effect simulation could be added here, keeping it static for reliability */}
                    <span className="text-4xl absolute -top-4 -left-2 text-[#8B4513]">"</span>
                    {stageConfig.introText}
                    <span className="text-4xl absolute -bottom-8 -right-0 text-[#8B4513]">"</span>
                </div>
            </div>

            <div className="mt-8 flex justify-end">
                <button 
                    onClick={onStart}
                    className="bg-red-700 hover:bg-red-800 text-white text-2xl md:text-3xl px-8 py-3 rounded shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all uppercase tracking-widest border-2 border-black"
                >
                    INICIAR MISSÃO
                </button>
            </div>
        </div>

      </div>
    </div>
  );
};

export default StageIntro;
