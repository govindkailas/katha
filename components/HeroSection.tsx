import React from 'react';
import { EpicData, EpicId } from '../types';
import { EPICS } from '../constants';

interface HeroSectionProps {
  onStart: () => void;
  isLoading: boolean;
  selectedEpic: EpicId;
  onSelectEpic: (id: EpicId) => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onStart, isLoading, selectedEpic, onSelectEpic }) => {
  const currentEpicData = EPICS[selectedEpic];

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 max-w-4xl mx-auto">
      <div className="mb-8 relative">
        <div className="absolute inset-0 bg-amber-600 blur-3xl opacity-20 rounded-full animate-pulse"></div>
        <svg 
          className="w-32 h-32 text-amber-500 relative z-10" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="1" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          <path d="M2 12h20" />
        </svg>
      </div>

      <h2 className="text-4xl md:text-6xl font-bold text-amber-100 mb-2 tracking-wide drop-shadow-lg cinzel">
        Katha
      </h2>
      <p className="text-sm uppercase tracking-[0.2em] text-amber-500/80 mb-8">Echoes of the Ancients</p>
      
      {/* Epic Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10 w-full">
        {(Object.values(EPICS) as EpicData[]).map((epic) => (
          <button
            key={epic.id}
            onClick={() => onSelectEpic(epic.id)}
            className={`
              relative p-6 rounded-xl border transition-all duration-300 text-left group
              ${selectedEpic === epic.id 
                ? 'bg-amber-900/30 border-amber-500/60 shadow-[0_0_20px_rgba(245,158,11,0.2)]' 
                : 'bg-black/20 border-white/10 hover:border-amber-500/30 hover:bg-black/40'}
            `}
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className={`text-xl font-bold cinzel ${selectedEpic === epic.id ? 'text-amber-100' : 'text-gray-400 group-hover:text-amber-200'}`}>
                {epic.title}
              </h3>
              {selectedEpic === epic.id && (
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse mt-2"></div>
              )}
            </div>
            <p className="text-xs text-amber-500/80 mb-2 uppercase tracking-wider">{epic.sage}</p>
            <p className="text-sm text-gray-400 leading-relaxed group-hover:text-gray-300">
              {epic.description}
            </p>
          </button>
        ))}
      </div>

      <button
        onClick={onStart}
        disabled={isLoading}
        className={`
          group relative px-12 py-5 bg-transparent overflow-hidden rounded-full border border-amber-500/50
          hover:border-amber-400 transition-all duration-300
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        <div className="absolute inset-0 w-0 bg-amber-600 transition-all duration-[250ms] ease-out group-hover:w-full opacity-20"></div>
        <span className="relative flex items-center gap-3 text-amber-100 font-bold tracking-widest uppercase text-lg">
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Summoning {currentEpicData.sage}...
            </>
          ) : (
            <>
              <span>Enter the Court</span>
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </>
          )}
        </span>
      </button>
    </div>
  );
};

export default HeroSection;