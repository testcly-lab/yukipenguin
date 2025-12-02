
import React, { useEffect, useState } from 'react';
import { PetType } from '../types';

export type Emotion = 'NEUTRAL' | 'HAPPY' | 'SAD' | 'TIRED' | 'DEAD';

interface PetRenderProps {
  type: PetType;
  actionState: 'IDLE' | 'WALK' | 'EAT' | 'SLEEP' | 'STUDY' | 'TIRED';
  emotion?: Emotion;
  isDirty?: boolean;
}

export const PetRender: React.FC<PetRenderProps> = ({ 
    type, 
    actionState, 
    emotion = 'NEUTRAL',
    isDirty = false 
}) => {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    // Animation loop
    const interval = setInterval(() => {
      setFrame(f => (f + 1) % 4); 
    }, 400); 
    return () => clearInterval(interval);
  }, []);

  // Determine bounce/wobble based on action
  let transform = '';
  switch (actionState) {
    case 'IDLE':
      transform = `translateY(${frame % 2 === 0 ? 0 : -2}px)`;
      break;
    case 'WALK':
      transform = `translateX(${Math.sin(frame) * 5}px) translateY(${Math.abs(Math.sin(frame * 2)) * -5}px)`;
      break;
    case 'EAT':
      transform = `scale(${frame % 2 === 0 ? 1 : 1.1})`;
      break;
    case 'SLEEP':
      transform = `scale(1, ${frame % 2 === 0 ? 0.9 : 0.95})`;
      break;
    case 'TIRED':
      transform = `translateY(${frame % 2 === 0 ? 2 : 4}px)`; // Drooping
      break;
    case 'STUDY':
        transform = `rotate(${frame % 2 === 0 ? -2 : 2}deg)`;
        break;
  }

  // --- Face Rendering Helpers ---
  const renderFace = (baseY: number, baseX: number, onDark: boolean = false) => {
      const fill = onDark ? "white" : "black";

      if (actionState === 'SLEEP') {
          return (
            <g fill={fill}>
                <rect x={baseX} y={baseY} width="8" height="2" />
                <rect x={baseX + 25} y={baseY} width="8" height="2" />
            </g>
          );
      }
      
      const isHappy = emotion === 'HAPPY';
      const isSad = emotion === 'SAD' || emotion === 'TIRED' || actionState === 'TIRED';

      return (
          <g>
              {/* Eyes */}
              <rect x={baseX} y={baseY} width="6" height="6" fill={fill} />
              <rect x={baseX + 25} y={baseY} width="6" height="6" fill={fill} />
              
              {/* Mouth */}
              {isHappy && (
                  <g fill={fill}>
                     <rect x={baseX + 5} y={baseY + 12} width="2" height="2" />
                     <rect x={baseX + 24} y={baseY + 12} width="2" height="2" />
                     <rect x={baseX + 7} y={baseY + 14} width="17" height="2" />
                  </g>
              )}
              
              {isSad && (
                  <g fill={fill}>
                      <rect x={baseX + 5} y={baseY + 14} width="2" height="2" />
                      <rect x={baseX + 24} y={baseY + 14} width="2" height="2" />
                      <rect x={baseX + 7} y={baseY + 12} width="17" height="2" />
                  </g>
              )}
              
              {!isHappy && !isSad && (
                  // Neutral
                  <rect x={baseX + 10} y={baseY + 12} width="11" height="2" fill={fill} />
              )}
          </g>
      );
  };

  // --- Pet Specific Renders ---

  const renderPenguin = () => (
      <g>
          {/* Feet */}
          <rect x="35" y="80" width="10" height="5" fill="#f97316" />
          <rect x="55" y="80" width="10" height="5" fill="#f97316" />
          
          {/* Body */}
          <path d="M30 20 Q50 10 70 20 L75 80 Q50 85 25 80 Z" fill="black" />
          {/* Belly */}
          <path d="M35 30 Q50 25 65 30 L65 75 Q50 80 35 75 Z" fill="white" />
          
          {/* Beak */}
          <polygon points="45,40 55,40 50,48" fill="#f97316" />

          {/* Face (eyes on black part usually, but simplified here to be on/near belly top) */}
          {/* Adjust face position for penguin */}
          {renderFace(25, 35, false)} 
      </g>
  );

  const renderTurtle = () => (
      <g>
           {/* Legs */}
          <rect x="25" y="65" width="10" height="8" fill="#4ade80" />
          <rect x="65" y="65" width="10" height="8" fill="#4ade80" />
          <rect x="30" y="60" width="40" height="5" fill="#22c55e" /> {/* Underbelly shadow */}

          {/* Head */}
          <rect x="70" y="45" width="20" height="15" fill="#4ade80" rx="5" />

          {/* Shell */}
          <path d="M20 60 Q50 20 80 60 Z" fill="#166534" />
          {/* Shell details */}
          <rect x="45" y="35" width="10" height="10" fill="#14532d" />
          <rect x="30" y="50" width="8" height="8" fill="#14532d" />
          <rect x="60" y="50" width="8" height="8" fill="#14532d" />

          {/* Face on Head */}
          <g transform="translate(45, 15) scale(0.6)">
             {renderFace(50, 45, false)}
          </g>
      </g>
  );

  const renderCat = () => (
      <g>
          {/* Tail */}
          <path d="M25 60 Q10 50 15 30" stroke="black" strokeWidth="6" fill="none" />

          {/* Body */}
          <path d="M30 50 L70 50 L75 80 L25 80 Z" fill="black" />
          
          {/* Head */}
          <rect x="30" y="25" width="40" height="30" fill="black" rx="5" />
          
          {/* Ears */}
          <polygon points="30,25 30,10 45,25" fill="black" />
          <polygon points="70,25 70,10 55,25" fill="black" />

          {/* Whiskers */}
          <line x1="25" y1="45" x2="15" y2="42" stroke="black" strokeWidth="2" />
          <line x1="25" y1="48" x2="15" y2="51" stroke="black" strokeWidth="2" />
          <line x1="75" y1="45" x2="85" y2="42" stroke="black" strokeWidth="2" />
          <line x1="75" y1="48" x2="85" y2="51" stroke="black" strokeWidth="2" />

          {renderFace(35, 35, true)}
      </g>
  );

  return (
    <div className="relative w-48 h-48 flex items-center justify-center">
      <svg 
        viewBox="0 0 100 100" 
        className="w-32 h-32 transition-transform duration-300"
        style={{ transform }}
      >
        {type === PetType.PENGUIN && renderPenguin()}
        {type === PetType.TURTLE && renderTurtle()}
        {type === PetType.CAT && renderCat()}
        
        {/* Dirty Particles */}
        {isDirty && (
            <g fill="black">
                <rect x={10 + (frame*5)} y="10" width="5" height="5" opacity="0.5"/>
                <rect x={80 - (frame*2)} y="20" width="3" height="3" opacity="0.5"/>
            </g>
        )}
      </svg>
      
      {/* Zzz Animation */}
      {actionState === 'SLEEP' && (
        <div className="absolute top-0 right-10 text-4xl animate-pulse">
          Zzz
        </div>
      )}
      
      {/* Sweat Drop for Tired/Study */}
      {(actionState === 'TIRED' || actionState === 'STUDY') && (
         <div className="absolute top-10 right-10 text-2xl animate-bounce">
         '
       </div>
      )}
      
       {/* Heart for Happy */}
       {emotion === 'HAPPY' && actionState !== 'SLEEP' && (
         <div className="absolute top-5 right-12 text-2xl animate-bounce text-red-500">
         ♥
       </div>
      )}
    </div>
  );
};
