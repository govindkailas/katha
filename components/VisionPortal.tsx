import React from 'react';

interface VisionPortalProps {
  imageUrl: string | null;
  isGenerating: boolean;
}

const VisionPortal: React.FC<VisionPortalProps> = ({ imageUrl, isGenerating }) => {
  return (
    <div className="relative w-full max-w-md aspect-square mx-auto my-8">
      {/* Frame / Ornament */}
      <div className="absolute inset-0 border-2 border-amber-600/30 rounded-lg transform rotate-2 pointer-events-none"></div>
      <div className="absolute inset-0 border-2 border-amber-500/20 rounded-lg transform -rotate-1 pointer-events-none"></div>
      
      <div className={`
        relative w-full h-full bg-black/40 rounded-lg overflow-hidden border border-amber-900/50 shadow-2xl
        flex items-center justify-center transition-all duration-1000
        ${imageUrl ? 'opacity-100' : 'opacity-80'}
      `}>
        
        {!imageUrl && !isGenerating && (
          <div className="text-amber-500/20 flex flex-col items-center">
             <svg className="w-16 h-16 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
             </svg>
             <span className="text-sm font-cinzel">Awaiting Vision</span>
          </div>
        )}

        {isGenerating && (
           <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10 backdrop-blur-sm">
             <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
             <span className="text-amber-200 text-sm tracking-widest cinzel animate-pulse">Conjuring Vision...</span>
           </div>
        )}

        {imageUrl && (
          <img 
            key={imageUrl} /* key ensures animation restarts on new image */
            src={imageUrl} 
            alt="Vision from Vyasa" 
            className="w-full h-full object-cover animate-in fade-in zoom-in duration-1000"
          />
        )}
        
        {/* Shine effect overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/10 to-transparent pointer-events-none mix-blend-overlay"></div>
      </div>
    </div>
  );
};

export default VisionPortal;