import React from 'react';

interface SikTechLogoProps {
  showText?: boolean;
  iconSize?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const SikTechLogo: React.FC<SikTechLogoProps> = ({
  showText = true,
  iconSize = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  };

  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      {/* Infinity-S Logo Icon */}
      <svg
        className={`${sizeClasses[iconSize]} transition-transform duration-300 hover:scale-105`}
        viewBox="0 0 250 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="siktech-logo-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" /> {/* Cyan */}
            <stop offset="50%" stopColor="#34d399" /> {/* Bright Green */}
            <stop offset="100%" stopColor="#fde047" /> {/* Yellow */}
          </linearGradient>
        </defs>

        {/* Left inner 'S' loop and outer infinity-loop combo */}
        <path
          d="M 75,130 
             C 45,130 25,110 25,80 
             C 25,50 45,30 75,30 
             C 95,30 110,42 120,55 
             L 170,115 
             C 178,124 192,130 205,130 
             C 230,130 250,110 250,80 
             C 250,50 230,30 205,30 
             C 190,30 178,36 170,45 
             L 120,105 
             C 112,114 98,122 85,124"
          stroke="url(#siktech-logo-grad)"
          strokeWidth="15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Second parallel loop that completes the 'S' shape on the left */}
        <path
          d="M 125,75 
             C 118,65 105,55 90,55 
             C 65,55 50,75 50,95 
             C 50,115 65,130 85,130"
          stroke="url(#siktech-logo-grad)"
          strokeWidth="15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showText && (
        <div className="mt-2.5 flex flex-col items-center">
          {/* SIK-TECH AI Text */}
          <span className="text-xl font-extrabold tracking-tight text-[#0ea5e9]">
            SIK-TECH AI
          </span>
          {/* Subtitle */}
          <span className="text-[10px] font-bold text-slate-500 tracking-tight mt-0.5">
            지역 상생형 자율 금융 플랫폼
          </span>
        </div>
      )}
    </div>
  );
};
