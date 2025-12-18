import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LiveClient } from './services/liveClient';
import { generateIllustration } from './services/imageGen';
import AudioVisualizer from './components/AudioVisualizer';
import HeroSection from './components/HeroSection';
import VisionPortal from './components/VisionPortal';
import UnderstandingDisplay from './components/UnderstandingDisplay';
import { ConnectionStatus, EpicId } from './types';
import { EPICS } from './constants';

const App: React.FC = () => {
  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [visionUrl, setVisionUrl] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [selectedEpic, setSelectedEpic] = useState<EpicId>('mahabharata');
  
  // Understanding State
  const [understanding, setUnderstanding] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  
  // Ref to hold the client instance across renders
  const liveClientRef = useRef<LiveClient | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const currentEpicData = EPICS[selectedEpic];

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (liveClientRef.current) {
        liveClientRef.current.disconnect();
      }
    };
  }, []);

  const handleConnect = useCallback(async () => {
    if (status === ConnectionStatus.CONNECTING || status === ConnectionStatus.CONNECTED) return;

    try {
      setStatus(ConnectionStatus.CONNECTING);
      setErrorMsg(null);
      setVisionUrl(null);
      setUnderstanding(null);
      setConfidence(null);

      const client = new LiveClient();
      liveClientRef.current = client;

      // Bind events
      client.onDisconnect = () => {
        setStatus(ConnectionStatus.DISCONNECTED);
        setAnalyser(null);
      };
      
      client.onError = (err) => {
        setStatus(ConnectionStatus.ERROR);
        setErrorMsg(err.message);
        setAnalyser(null);
      };

      // Handle image generation requests from the model
      client.onGenerateImage = async (prompt) => {
        setIsGeneratingImage(true);
        try {
          console.log("Generating vision for:", prompt);
          const url = await generateIllustration(prompt);
          if (url) {
            setVisionUrl(url);
          }
        } catch (e) {
          console.error("Error generating vision", e);
        } finally {
          setIsGeneratingImage(false);
        }
      };

      // Handle understanding updates
      client.onUnderstandingUpdate = (summary, conf) => {
        setUnderstanding(summary);
        setConfidence(conf);
      };

      // Connect with the selected Epic's system instruction
      await client.connect(currentEpicData.systemInstruction);
      
      setAnalyser(client.outputAnalyser);
      setStatus(ConnectionStatus.CONNECTED);

    } catch (e: any) {
      console.error(e);
      setStatus(ConnectionStatus.ERROR);
      setErrorMsg(e.message || "Failed to connect to the storyteller.");
    }
  }, [status, currentEpicData]);

  const handleDisconnect = useCallback(() => {
    if (liveClientRef.current) {
      liveClientRef.current.disconnect();
      liveClientRef.current = null;
    }
    setStatus(ConnectionStatus.DISCONNECTED);
    setAnalyser(null);
    setVisionUrl(null);
    setUnderstanding(null);
    setConfidence(null);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col">
      {/* Background Ornamentation */}
      <div className="absolute inset-0 ornament-pattern z-0 pointer-events-none"></div>
      
      {/* Header */}
      <header className="relative z-10 p-6 flex justify-between items-center bg-gradient-to-b from-[#0f0505] to-transparent">
        <div className="flex items-center gap-2">
           <span className="text-2xl text-amber-500 font-bold cinzel">ॐ</span>
           <div>
             <h1 className="text-xl font-bold text-amber-100 tracking-wider">Katha</h1>
             {status === ConnectionStatus.CONNECTED && (
               <p className="text-[10px] text-amber-500/60 uppercase tracking-widest">{currentEpicData.title}</p>
             )}
           </div>
        </div>
        
        {status === ConnectionStatus.CONNECTED && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-900/30 border border-red-500/30">
             <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
             <span className="text-xs text-red-200 uppercase tracking-widest font-bold">Live</span>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-grow flex flex-col items-center justify-center p-4">
        
        {status === ConnectionStatus.ERROR && (
          <div className="absolute top-24 mx-auto bg-red-900/80 border border-red-500 text-red-100 px-6 py-4 rounded-lg max-w-md text-center backdrop-blur-sm">
            <h3 className="font-bold mb-2">Connection Interrupted</h3>
            <p>{errorMsg}</p>
            <button 
              onClick={() => setStatus(ConnectionStatus.DISCONNECTED)}
              className="mt-4 text-sm underline hover:text-white"
            >
              Return to Entrance
            </button>
          </div>
        )}

        {(status === ConnectionStatus.DISCONNECTED || status === ConnectionStatus.CONNECTING) && (
          <HeroSection 
            onStart={handleConnect} 
            isLoading={status === ConnectionStatus.CONNECTING} 
            selectedEpic={selectedEpic}
            onSelectEpic={setSelectedEpic}
          />
        )}

        {status === ConnectionStatus.CONNECTED && (
          <div className="flex flex-col md:flex-row items-start justify-center w-full max-w-6xl animate-in fade-in zoom-in duration-500 gap-12 mt-4">
            
            {/* Left Column: Visualizer, Understanding & Controls */}
            <div className="flex flex-col items-center max-w-md w-full order-2 md:order-1">
                <div className="text-center mb-6">
                  <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500 cinzel mb-2">
                    {currentEpicData.sage} is Listening
                  </h2>
                  <p className="text-amber-200/60 text-sm font-light tracking-widest uppercase">
                    Speak of the {currentEpicData.title}
                  </p>
                </div>

                <div className="relative mb-6 w-56 h-56 md:w-64 md:h-64">
                   {/* Decorative Ring */}
                   <div className="absolute inset-0 border border-amber-500/20 rounded-full scale-110"></div>
                   <div className="absolute inset-0 border border-amber-500/10 rounded-full scale-125 animate-pulse"></div>
                   
                   <AudioVisualizer 
                     analyser={analyser} 
                     isActive={true} 
                     accentColor="#d97706" 
                   />
                </div>

                <UnderstandingDisplay summary={understanding} confidence={confidence} />

                <div className="flex gap-4 mt-8">
                  <button
                    onClick={handleDisconnect}
                    className="group px-6 py-3 rounded-full bg-red-900/20 border border-red-500/30 text-red-300 hover:bg-red-900/40 hover:border-red-500/60 transition-all duration-300 flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                    <span>End Session</span>
                  </button>
                </div>
            </div>

            {/* Right Column: Vision Portal */}
            <div className="w-full max-w-md order-1 md:order-2">
                <VisionPortal imageUrl={visionUrl} isGenerating={isGeneratingImage} />
                
                {/* Suggestions */}
                <div className="grid grid-cols-2 gap-2 text-center text-[10px] md:text-xs text-amber-400/40 mt-6">
                   <div className="p-2 border border-amber-500/10 rounded cursor-default hover:bg-amber-900/10 transition-colors">
                      {selectedEpic === 'mahabharata' ? '"Show me Karna\'s armor"' : '"Show me Hanuman\'s mace"'}
                   </div>
                   <div className="p-2 border border-amber-500/10 rounded cursor-default hover:bg-amber-900/10 transition-colors">
                      {selectedEpic === 'mahabharata' ? '"Visualize the dice game"' : '"Visualize the bridge to Lanka"'}
                   </div>
                </div>
            </div>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 p-4 text-center text-amber-900/40 text-xs mt-auto">
        <p>Powered by Gemini 2.5 Live API & Flash Image</p>
      </footer>
    </div>
  );
};

export default App;