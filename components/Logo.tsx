import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = "w-full h-full", showText = true }) => {
  return (
    <svg 
      viewBox="0 0 200 200" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Group for the Icon part to center it properly */}
      <g transform="translate(25, 20) scale(0.8)">
        {/* Chart Bars (Dark Navy) */}
        <rect x="25" y="80" width="15" height="40" rx="4" fill="#0f172a" />
        <rect x="55" y="60" width="15" height="60" rx="4" fill="#0f172a" />
        <rect x="85" y="40" width="15" height="80" rx="4" fill="#0f172a" />

        {/* Arrow (Dark Navy) */}
        {/* Using a path to draw the arrow going up behind the coin */}
        <path 
          d="M10 90 L60 40 L90 70 L130 30" 
          stroke="#0f172a" 
          strokeWidth="16" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
        {/* Arrow Head */}
        <path 
          d="M115 30 L155 30 L135 55" 
          fill="#0f172a"
          transform="rotate(-45 135 42)"
        />

        {/* Coin (Green) */}
        <circle cx="145" cy="90" r="45" fill="#22c55e" stroke="white" strokeWidth="0" />
        
        {/* Dollar Sign */}
        <text 
          x="145" 
          y="108" 
          textAnchor="middle" 
          fill="white" 
          fontSize="50" 
          fontFamily="sans-serif" 
          fontWeight="bold"
        >
          $
        </text>
      </g>

      {/* Text Part */}
      {showText && (
        <g transform="translate(0, 10)">
          <text 
            x="100" 
            y="165" 
            textAnchor="middle" 
            fill="#0f172a" 
            fontSize="32" 
            fontFamily="'Inter', sans-serif" 
            fontWeight="900" 
            letterSpacing="1"
          >
            KONAB
          </text>
          <text 
            x="100" 
            y="188" 
            textAnchor="middle" 
            fill="#0f172a" 
            fontSize="16" 
            fontFamily="'Inter', sans-serif" 
            fontWeight="bold" 
            letterSpacing="3"
          >
            FINANCE
          </text>
        </g>
      )}
    </svg>
  );
};

export default Logo;