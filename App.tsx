
import React, { useState, useEffect } from 'react';
import { PetType, GameState, PetData, PetStats, LogEntry } from './types';
import { PixelButton, PixelCard, PixelInput, PixelProgress, PixelModal } from './components/PixelComponents';
import { PetRender, Emotion } from './components/PetRender';
import { Sun, Moon, Utensils, Book, Footprints, ShowerHead, BedDouble, RotateCcw, HelpCircle, MapPin, Trophy, Sparkles, Zap, Heart, Smile, Brain, Star } from 'lucide-react';

// --- Constants ---
const INITIAL_STATS: PetStats = {
  energy: 0,
  health: 0,
  hygiene: 0,
  mood: 0,
  intelligence: 0,
};

const QUOTES = [
    "Discipline is freedom.",
    "Small habits, big results.",
    "Today is a new opportunity.",
    "Be 1% better than yesterday.",
    "Consistency is key.",
    "Focus on the process, not the outcome.",
    "Your future is created by what you do today.",
    "Rest is part of the work.",
    "You are your own masterpiece."
];

// Map scenes to Pet Types
const PET_SCENES = {
    [PetType.PENGUIN]: { name: 'Snow Field (雪地)', bg: '#eff6ff', description: 'Chilly winds and soft snow.' },
    [PetType.TURTLE]: { name: 'Lotus Pond (池塘)', bg: '#ecfdf5', description: 'Quiet ripples and lotus leaves.' },
    [PetType.CAT]: { name: 'Sunny Meadow (草地)', bg: '#f7fee7', description: 'Warm sun and tall grass.' },
};

const App: React.FC = () => {
  // --- State ---
  const [gameState, setGameState] = useState<GameState>(GameState.INTRO);
  const [pet, setPet] = useState<PetData>({
    name: '',
    type: PetType.PENGUIN,
    level: 1,
    stats: INITIAL_STATS,
    ageDays: 1,
    lastActionLog: 'Born today.',
    isSleeping: false,
  });
  
  // UI State
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [inputName, setInputName] = useState('');
  const [inputType, setInputType] = useState<PetType>(PetType.PENGUIN);
  const [isNight, setIsNight] = useState(false);
  const [showActionModal, setShowActionModal] = useState<null | 'EAT' | 'STUDY'>(null);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);
  const [showAdventure, setShowAdventure] = useState(false); // Simplified boolean
  const [modalInput, setModalInput] = useState(''); 
  const [isLoading, setIsLoading] = useState(false);
  const [currentActionState, setCurrentActionState] = useState<'IDLE' | 'WALK' | 'EAT' | 'SLEEP' | 'STUDY' | 'TIRED'>('IDLE');
  const [tempEmotion, setTempEmotion] = useState<Emotion | null>(null);
  const [dailyQuote, setDailyQuote] = useState('');
  const [greeting, setGreeting] = useState('');
  const [showRewardAnimation, setShowRewardAnimation] = useState(false);

  // --- Effects ---

  // Clock & Greeting Logic
  useEffect(() => {
    const updateTimeContext = () => {
      const now = new Date();
      const hour = now.getHours();
      
      // Late night logic: 23:00 - 06:00
      const isLate = hour >= 23 || hour < 6;
      setIsNight(isLate);

      // Greeting Logic
      if (hour < 12) setGreeting("Good Morning");
      else if (hour < 18) setGreeting("Good Afternoon");
      else setGreeting("Good Evening");
    };
    
    // Pick random quote on mount
    setDailyQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    
    updateTimeContext();
    const interval = setInterval(updateTimeContext, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  // Sync sleep state with game state
  useEffect(() => {
    if (pet.isSleeping) {
        setGameState(GameState.SLEEPING);
        setCurrentActionState('SLEEP');
    } else if (gameState === GameState.SLEEPING) {
        setGameState(GameState.PLAYING);
        setCurrentActionState(isNight ? 'TIRED' : 'IDLE');
    }
  }, [pet.isSleeping, isNight, gameState]);

  // Check for Level Up
  useEffect(() => {
      if (gameState !== GameState.PLAYING) return;
      const { energy, health, hygiene, mood, intelligence } = pet.stats;
      if (energy >= 100 && health >= 100 && hygiene >= 100 && mood >= 100 && intelligence >= 100) {
          setShowLevelUpModal(true);
      }
  }, [pet.stats, gameState]);

  // Stat Decay
  useEffect(() => {
    const decay = setInterval(() => {
      if (gameState !== GameState.PLAYING || showAdventure || pet.isSleeping) return;
      
      setPet(prev => ({
        ...prev,
        stats: {
          ...prev.stats,
          hygiene: Math.max(0, prev.stats.hygiene - 1),
          energy: Math.max(0, prev.stats.energy - 0.5), 
        }
      }));
    }, 60000); 

    return () => clearInterval(decay);
  }, [gameState, showAdventure, pet.isSleeping]);


  // --- Helpers ---
  
  const addLog = (action: string, type: LogEntry['actionType'] = 'EAT') => {
    setLogs(prev => [{
      id: Date.now().toString(),
      timestamp: Date.now(),
      actionType: type,
      description: action
    }, ...prev.slice(0, 9)]); // Keep last 10
  };

  const updateStats = (deltas: Partial<PetStats>) => {
    setPet(prev => {
      const newStats = { ...prev.stats };
      (Object.keys(deltas) as Array<keyof PetStats>).forEach(key => {
        const val = deltas[key];
        if (val !== undefined) {
            // Cap at 100
          newStats[key] = Math.max(0, Math.min(100, newStats[key] + val));
        }
      });
      return { ...prev, stats: newStats };
    });
  };

  const triggerReaction = (emotion: Emotion, text: string) => {
      setTempEmotion(emotion);
      setPet(prev => ({ ...prev, lastActionLog: text }));
      setTimeout(() => setTempEmotion(null), 2000);
  };

  // Calculate current base emotion
  const getBaseEmotion = (): Emotion => {
      if (tempEmotion) return tempEmotion;
      if (isNight && !pet.isSleeping) return 'TIRED';
      // If any stat is 0, sad
      if (Object.values(pet.stats).some(v => v === 0)) return 'SAD';
      return 'NEUTRAL';
  };

  // --- Actions ---

  const handleCreate = () => {
    if (!inputName.trim()) return;
    setPet(prev => ({ ...prev, name: inputName, type: inputType }));
    setGameState(GameState.PLAYING);
  };

  const handleLevelUp = () => {
      setPet(prev => ({
          ...prev,
          level: prev.level + 1,
          stats: INITIAL_STATS, // Reset to 0 for next level
          lastActionLog: `Level ${prev.level + 1} started!`
      }));
      setShowLevelUpModal(false);
      triggerReaction('HAPPY', "I feel stronger!");
      addLog(`Achieved Level ${pet.level + 1}! All stats reset.`, 'LEVEL_UP');
  };

  const handleFeed = async () => {
    if (!modalInput) return;
    setIsLoading(true);
    setCurrentActionState('EAT');
    
    // Eating increases Health and Energy
    updateStats({ health: 10, energy: 10 });
    
    addLog(`Ate ${modalInput}. (+10 Health, +10 Energy)`, 'EAT');
    triggerReaction('HAPPY', "Delicious!");
    
    setTimeout(() => {
      setCurrentActionState(isNight ? 'TIRED' : 'IDLE');
      setIsLoading(false);
      setShowActionModal(null);
      setModalInput('');
    }, 1500);
  };

  const handleStudy = async () => {
    const minutes = parseInt(modalInput);
    if (isNaN(minutes) || minutes <= 0) return;
    
    // Study costs Energy!
    if (pet.stats.energy < 5) {
        triggerReaction('TIRED', "Too tired to study...");
        return;
    }

    setIsLoading(true);
    setCurrentActionState('STUDY');

    // 10 mins = 2 INT. Cost 5 Energy.
    const intGain = Math.ceil(minutes / 10) * 2;
    const energyCost = 5;

    updateStats({ intelligence: intGain, energy: -energyCost });
    addLog(`Studied for ${minutes} min. (+${intGain} Int, -${energyCost} Energy)`, 'STUDY');
    triggerReaction('NEUTRAL', "Learning...");

    setTimeout(() => {
      setCurrentActionState(isNight ? 'TIRED' : 'IDLE');
      setIsLoading(false);
      setShowActionModal(null);
      setModalInput('');
    }, 1500);
  };

  const handleBath = () => {
      setIsLoading(true);
      setCurrentActionState('IDLE'); 
      
      updateStats({ hygiene: 20 });
      addLog("Took a bath. (+20 Hygiene)", 'BATH');
      triggerReaction('HAPPY', "Clean!");
      
      setTimeout(() => setIsLoading(false), 1000);
  };

  const handleWalk = () => {
      if (pet.stats.energy < 10) {
          triggerReaction('TIRED', "Need energy first...");
          return;
      }
      if (isNight) {
          triggerReaction('TIRED', "It's too dark.");
          return;
      }
      
      setShowAdventure(true);
      // Don't set state to WALK here, wait for render inside modal
  };

  const handleReturnHome = () => {
      setShowAdventure(false);
      // Walk increases Mood, costs Energy
      updateStats({ mood: 15, energy: -10 });
      addLog("Returned from adventure. (+15 Mood, -10 Energy)", 'OUT');
      triggerReaction('HAPPY', "Fun trip!");
      setCurrentActionState('IDLE');
  };

  const handleSleep = () => {
      const now = new Date();
      const hour = now.getHours();
      
      // Reward Window: 20:00 - 23:00 (Hours 20, 21, 22)
      const isGoldenTime = hour >= 20 && hour < 23;

      if (isGoldenTime) {
          setShowRewardAnimation(true);
          updateStats({
              energy: 20,
              health: 5,
              mood: 5,
              intelligence: 5,
              hygiene: 5
          });
          setTimeout(() => setShowRewardAnimation(false), 3000);
      }

      setPet(prev => ({...prev, isSleeping: true}));
      triggerReaction('NEUTRAL', isGoldenTime ? "Perfect timing." : "Goodnight.");
      addLog(isGoldenTime ? "Slept early (Golden Time!). All stats boosted!" : "Went to sleep.", 'SLEEP');
  };

  const handleWake = () => {
      setPet(prev => ({
          ...prev, 
          isSleeping: false,
          stats: {
              ...prev.stats,
              energy: 100, // Fully restore energy on wake
          }
      }));
      addLog("Woke up. (+100 Energy)", 'SLEEP');
      triggerReaction('HAPPY', "Good morning!");
  };

  // --- Render ---

  if (gameState === GameState.INTRO || gameState === GameState.CREATION) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <PixelCard className="w-full max-w-md text-center space-y-8">
          <h1 className="text-4xl font-bold mb-8">feed yourself</h1>
          
          <div className="space-y-4">
            <p className="text-xl">Choose your form:</p>
            <div className="flex justify-center gap-4">
              {[PetType.PENGUIN, PetType.TURTLE, PetType.CAT].map(t => (
                <button
                  key={t}
                  onClick={() => setInputType(t)}
                  className={`p-4 border-2 transition-all ${inputType === t ? 'border-black bg-gray-100 scale-105' : 'border-transparent hover:border-gray-300'}`}
                >
                   <div className="w-16 h-16 relative">
                     <PetRender type={t} actionState="IDLE" />
                   </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <PixelInput 
              placeholder="Enter Name..." 
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              maxLength={12}
            />
            <PixelButton 
              className="w-full" 
              onClick={handleCreate}
              disabled={!inputName.trim()}
            >
              Start Life
            </PixelButton>
          </div>
        </PixelCard>
      </div>
    );
  }

  // Current Scene for Adventure
  const currentScene = PET_SCENES[pet.type];

  return (
    <div className="min-h-screen flex flex-col items-center p-4 font-mono transition-colors duration-1000"
         style={{ backgroundColor: isNight ? '#2a2a2a' : '#f0f0f0' }}>
      
      {/* Global Header */}
        <div className="w-full max-w-md mb-6 flex justify-between items-start relative z-10">
            <div className="space-y-1">
                <h2 className={`text-2xl font-bold ${isNight ? 'text-white' : 'text-black'}`}>
                    {greeting}, {pet.name}.
                </h2>
                <p className={`text-sm italic opacity-80 ${isNight ? 'text-gray-300' : 'text-gray-600'}`}>
                    "{dailyQuote}"
                </p>
            </div>
            
            <PixelButton 
                variant="secondary" 
                onClick={() => setShowHelpModal(true)}
                className="!p-2 !border-2"
                aria-label="Help"
            >
                <HelpCircle size={24} />
            </PixelButton>
        </div>

      {/* Main Game Area */}
      <div className="w-full max-w-md space-y-6 relative z-10">
        
        {/* Pet Display */}
            <PixelCard className={`h-64 flex flex-col items-center justify-center transition-colors duration-500 ${isNight ? 'bg-gray-200' : 'bg-white'}`}>
            <div className="flex w-full justify-between items-start absolute top-4 px-4">
                 <div className="flex items-center gap-2">
                    {isNight ? <Moon size={20} /> : <Sun size={20} />}
                    <span className="font-bold">Lvl {pet.level}</span>
                 </div>
            </div>

            <PetRender 
                type={pet.type} 
                actionState={currentActionState} 
                emotion={getBaseEmotion()}
                isDirty={pet.stats.hygiene < 20}
            />
            
            {/* Speech Bubble */}
            <div className="mt-4 min-h-[2rem] text-center italic">
                "{pet.lastActionLog}"
            </div>
            </PixelCard>

        {/* Status Bars - 5 Stats with Explicit Labels */}
            <PixelCard className="space-y-1">
                <div className="grid grid-cols-1 gap-1">
                    <PixelProgress 
                        label={<><Zap size={16}/> ENERGY (体力)</>} 
                        value={pet.stats.energy} 
                    />
                    <PixelProgress 
                        label={<><Heart size={16}/> HEALTH (健康)</>} 
                        value={pet.stats.health} 
                    />
                    <PixelProgress 
                        label={<><ShowerHead size={16}/> HYGIENE (卫生)</>} 
                        value={pet.stats.hygiene} 
                    />
                    <PixelProgress 
                        label={<><Smile size={16}/> MOOD (心情)</>} 
                        value={pet.stats.mood} 
                    />
                    <PixelProgress 
                        label={<><Brain size={16}/> INTEL (智力)</>} 
                        value={pet.stats.intelligence} 
                    />
                </div>
            </PixelCard>

        {/* Controls */}
            <div className="grid grid-cols-3 gap-2">
            <PixelButton onClick={() => setShowActionModal('EAT')} disabled={isLoading || pet.isSleeping}>
                <Utensils className="mx-auto" />
                <span className="text-[10px] md:text-sm">EAT</span>
            </PixelButton>
            
            <PixelButton onClick={handleBath} disabled={isLoading || pet.isSleeping}>
                <ShowerHead className="mx-auto" />
                <span className="text-[10px] md:text-sm">BATH</span>
            </PixelButton>
            
            <PixelButton onClick={handleWalk} disabled={isLoading || pet.isSleeping}>
                <Footprints className="mx-auto" />
                <span className="text-[10px] md:text-sm">OUT</span>
            </PixelButton>
            
            <PixelButton onClick={() => setShowActionModal('STUDY')} disabled={isLoading || pet.isSleeping}>
                <Book className="mx-auto" />
                <span className="text-[10px] md:text-sm">STUDY</span>
            </PixelButton>

            <PixelButton onClick={handleSleep} disabled={isLoading || pet.isSleeping}>
                <BedDouble className="mx-auto" />
                <span className="text-[10px] md:text-sm">SLEEP</span>
            </PixelButton>

            <PixelButton variant="secondary" onClick={() => window.location.reload()}>
                <RotateCcw className="mx-auto" />
                <span className="text-[10px] md:text-sm">RESET</span>
            </PixelButton>
            </div>

        {/* Logs */}
            <PixelCard className="min-h-[150px]">
            <h3 className="uppercase underline mb-2">History</h3>
            <div className="space-y-2 text-sm max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                {logs.length === 0 && <span className="text-gray-400">No activity yet.</span>}
                {logs.map(log => {
                    const date = new Date(log.timestamp);
                    const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
                    return (
                        <div key={log.id} className="flex justify-between border-b border-gray-100 pb-1">
                            <span className="font-bold min-w-[3rem]">{timeStr}</span>
                            <span className="text-right ml-2 text-gray-700">{log.description}</span>
                        </div>
                    );
                })}
            </div>
            </PixelCard>

      </div>

      {/* Sleep Overlay */}
      {gameState === GameState.SLEEPING && (
          <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center text-white">
              {showRewardAnimation && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="animate-spin absolute text-white opacity-80" style={{ fontSize: '12rem' }}>✦</div>
                      <div className="animate-ping absolute text-white opacity-50" style={{ fontSize: '10rem' }}>✦</div>
                      <div className="animate-bounce bg-white text-black p-4 border-4 border-white text-2xl font-bold mt-48 z-10">
                          PERFECT SLEEP BONUS!
                      </div>
                  </div>
              )}
              <div className="text-6xl mb-8 animate-pulse">Zzz...</div>
              <p className="mb-8 text-xl">Goodnight, {pet.name}.</p>
              <PixelButton variant="secondary" onClick={handleWake}>WAKE UP</PixelButton>
          </div>
      )}

      {/* Level Up Modal */}
      <PixelModal
        isOpen={showLevelUpModal}
        onClose={() => {}}
        title="LEVEL UP!"
        footer={<PixelButton onClick={handleLevelUp} className="w-full">EVOLVE</PixelButton>}
      >
          <div className="text-center py-8">
              <Trophy size={64} className="mx-auto mb-4 text-black" />
              <p className="text-xl mb-2">Congratulations!</p>
              <p>You have mastered yourself.</p>
              <div className="flex justify-center gap-1 mt-4">
                  <Sparkles size={20} />
                  <span>Ready for Level {pet.level + 1}?</span>
                  <Sparkles size={20} />
              </div>
          </div>
      </PixelModal>
      
      {/* Adventure Modal - The "Prompt Box" for going out */}
      <PixelModal
        isOpen={showAdventure}
        onClose={handleReturnHome}
        title="ADVENTURE TIME"
        maxWidthClassName="max-w-2xl" // WIDER MODAL
      >
          {showAdventure && (
             <div className="flex flex-col items-center justify-center space-y-4 p-8 rounded border-2 border-black min-h-[400px]" 
                  style={{ backgroundColor: currentScene.bg }}>
                 
                 <div className="flex items-center gap-2 bg-white/80 p-3 rounded border border-black shadow-sm mb-6 text-black scale-125">
                     <MapPin size={24} />
                     <span className="font-bold uppercase text-lg">{currentScene.name}</span>
                 </div>

                 {/* Larger Pet Render for the scene */}
                 <div className="relative w-72 h-72 flex items-center justify-center">
                      <div className="absolute bottom-0 w-full h-12 bg-black/10 rounded-full scale-x-75" /> 
                      <div className="scale-150 transform">
                        <PetRender 
                            type={pet.type} 
                            actionState="WALK" 
                            emotion="HAPPY"
                        />
                      </div>
                 </div>
                 
                 <p className="text-center italic bg-white/60 p-4 rounded w-full text-black text-lg max-w-md">
                     "{currentScene.description}"
                 </p>

                 <PixelButton onClick={handleReturnHome} className="w-full max-w-xs mt-8 py-4">
                     GO HOME (回家)
                 </PixelButton>
             </div>
          )}
      </PixelModal>

      {/* Action Modals (Eat/Study) */}
      <PixelModal 
        isOpen={!!showActionModal} 
        onClose={() => { setShowActionModal(null); setModalInput(''); }}
        title={showActionModal === 'EAT' ? 'What to eat?' : 'Study time?'}
      >
            <div className="mb-4">
                <p className="mb-2 text-sm text-gray-600">
                    {showActionModal === 'EAT' 
                        ? 'Enter food name. (+Health, +Energy)' 
                        : 'Enter minutes. (+Int, -Energy)'}
                </p>
                <PixelInput 
                autoFocus
                type={showActionModal === 'STUDY' ? 'number' : 'text'}
                placeholder={showActionModal === 'EAT' ? 'e.g. Salad' : 'e.g. 60'}
                value={modalInput}
                onChange={e => setModalInput(e.target.value)}
                />
            </div>
            
            <div className="flex gap-2">
              <PixelButton 
                className="flex-1" 
                onClick={showActionModal === 'EAT' ? handleFeed : handleStudy}
              >
                CONFIRM
              </PixelButton>
              <PixelButton 
                variant="secondary" 
                className="flex-1"
                onClick={() => { setShowActionModal(null); setModalInput(''); }}
              >
                CANCEL
              </PixelButton>
            </div>
      </PixelModal>
      
      {/* Help Modal */}
      <PixelModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
        title="Manual"
        footer={
            <PixelButton className="w-full" onClick={() => setShowHelpModal(false)}>
                CLOSE MANUAL
            </PixelButton>
        }
      >
          <div className="space-y-6 text-sm pb-2 text-black">
              <section>
                <h4 className="font-bold border-b-2 border-black mb-2 pb-1">Design Philosophy</h4>
                <p className="italic">
                    "Feed Yourself is not just about raising a digital pet—it is about raising yourself. 
                    The pet mirrors your habits. Treat it well, and you treat yourself well."
                </p>
              </section>

              <section>
                  <h4 className="font-bold border-b-2 border-black mb-2 pb-1">The 5 Pillars</h4>
                  <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                          <Zap size={16} className="mt-1 shrink-0"/>
                          <div><strong>ENERGY (体力):</strong> Fuel for actions. Restored by Food & Sleep. Spent by studying & walking.</div>
                      </li>
                      <li className="flex items-start gap-2">
                          <Heart size={16} className="mt-1 shrink-0"/>
                          <div><strong>HEALTH (健康):</strong> Physical state. Increased by eating healthy food.</div>
                      </li>
                      <li className="flex items-start gap-2">
                          <ShowerHead size={16} className="mt-1 shrink-0"/>
                          <div><strong>HYGIENE (卫生):</strong> Cleanliness. Increased by bathing.</div>
                      </li>
                      <li className="flex items-start gap-2">
                          <Smile size={16} className="mt-1 shrink-0"/>
                          <div><strong>MOOD (心情):</strong> Happiness. Increased by going out on adventures.</div>
                      </li>
                      <li className="flex items-start gap-2">
                          <Brain size={16} className="mt-1 shrink-0"/>
                          <div><strong>INTEL (智力):</strong> Wisdom. Increased by studying (costs energy).</div>
                      </li>
                  </ul>
              </section>
              
              <section>
                  <h4 className="font-bold border-b-2 border-black mb-2 pb-1">Golden Rules</h4>
                  <ul className="list-disc pl-4 space-y-1">
                      <li><strong>Start at 0:</strong> You must build your stats from scratch.</li>
                      <li><strong>Golden Sleep:</strong> Sleep between 20:00 - 23:00 for a massive bonus to ALL stats!</li>
                      <li><strong>Level Up:</strong> Fill all 5 bars to 100 to advance.</li>
                  </ul>
              </section>

              <section className="text-center pt-4 opacity-60">
                  <p>Developed by yuki，2002</p>
                  <p>v1.0.0</p>
              </section>
          </div>
      </PixelModal>

    </div>
  );
};

export default App;
