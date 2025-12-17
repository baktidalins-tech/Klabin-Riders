
import React from 'react';
import { CHARACTER_ROSTER } from '../constants';
import { CharacterConfig } from '../types';

interface Props {
  onSelect: (char: CharacterConfig) => void;
}

const CharacterSelect: React.FC<Props> = ({ onSelect }) => {
  return (
    <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center text-white z-50 p-4">
      <h1 className="text-4xl md:text-6xl text-yellow-500 mb-8 font-bold tracking-widest text-center">
        SELECIONE SEU PEÃO
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl w-full overflow-y-auto max-h-[70vh] p-4">
        {CHARACTER_ROSTER.map((char) => (
          <button
            key={char.id}
            onClick={() => onSelect(char)}
            className="flex flex-col items-center bg-gray-800 border-4 border-gray-600 hover:border-yellow-500 p-4 rounded-lg transition-all transform hover:scale-105 group"
          >
            <div className="relative w-32 h-32 mb-4 bg-gray-700 rounded-full overflow-hidden border-4 border-white group-hover:border-yellow-400">
               <img 
                 src={char.avatarUrl} 
                 alt={char.name} 
                 className="w-full h-full object-cover"
               />
            </div>
            <h2 className="text-2xl font-bold text-yellow-400 mb-2">{char.name}</h2>
            <div className="text-sm text-gray-300 text-center space-y-1">
                <p className="italic">"{char.description}"</p>
                <div className="flex gap-2 justify-center mt-2">
                    <span className="bg-blue-900 px-2 py-1 rounded text-xs">{char.weapon}</span>
                </div>
            </div>
          </button>
        ))}
      </div>
      
      <div className="mt-8 text-center text-gray-500 animate-pulse">
        KLABIN RIDERS: O TURNO DA JUSTIÇA
      </div>
    </div>
  );
};

export default CharacterSelect;
