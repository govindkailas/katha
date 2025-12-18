import React from 'react';

interface UnderstandingDisplayProps {
  summary: string | null;
  confidence: number | null;
}

const UnderstandingDisplay: React.FC<UnderstandingDisplayProps> = ({ summary, confidence }) => {
  if (!summary || confidence === null) return null;

  // Color logic based on threshold
  const isHighConfidence = confidence > 90;
  const barColor = isHighConfidence ? 'bg-green-500' : 'bg-amber-500';
  const borderColor = isHighConfidence ? 'border-green-500/30' : 'border-amber-500/30';
  const textColor = isHighConfidence ? 'text-green-100' : 'text-amber-100';

  return (
    <div className={`
      animate-in slide-in-from-bottom fade-in duration-500
      mt-6 px-5 py-3 rounded-lg border bg-black/40 backdrop-blur-md
      ${borderColor} w-full max-w-sm
    `}>
      <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] uppercase tracking-widest text-white/40">Vyasa's Understanding</span>
        <span className={`text-xs font-bold ${textColor}`}>{confidence}% Confidence</span>
      </div>
      
      <p className="text-sm text-white/90 italic mb-3 leading-relaxed">
        "{summary}"
      </p>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
        <div 
          className={`h-full ${barColor} transition-all duration-1000 ease-out`}
          style={{ width: `${confidence}%` }}
        />
      </div>

      {!isHighConfidence && (
         <div className="mt-2 text-[10px] text-amber-400/80 flex items-center gap-1">
           <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
           <span>Confirming with you...</span>
         </div>
      )}
    </div>
  );
};

export default UnderstandingDisplay;