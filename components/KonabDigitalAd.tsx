import React from 'react';
import { Cpu, Zap, ArrowRight, Hexagon, Sparkles } from 'lucide-react';

interface KonabDigitalAdProps {
  variant?: 'banner' | 'card' | 'sidebar';
  className?: string;
}

const KonabDigitalAd: React.FC<KonabDigitalAdProps> = ({ variant = 'banner', className = '' }) => {
  return (
    <div className={`relative overflow-hidden rounded-2xl group cursor-pointer transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 ${className}`}>
      {/* Background with Techno Gradient */}
      <div className="absolute inset-0 bg-slate-900">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#0B1120] to-[#001E3C]"></div>
        
        {/* Grid Effect */}
        <div className="absolute inset-0 opacity-20" 
             style={{ backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
        </div>

        {/* Animated Glow Orbs */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-600 rounded-full blur-[100px] opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-cyan-500 rounded-full blur-[100px] opacity-10 group-hover:opacity-20 transition-opacity duration-500"></div>
        
        {/* Holographic Line */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
      </div>

      {/* Content Container */}
      <div className={`relative z-10 flex ${variant === 'sidebar' ? 'flex-col items-start p-5' : 'items-center justify-between p-6 md:p-8'} h-full`}>
        
        {/* Left Side: Brand & Text */}
        <div className="flex-1 space-y-3">
          {/* Brand Logo Area */}
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Hexagon size={18} className="text-white" strokeWidth={3} />
            </div>
            <span className="text-white font-bold tracking-wider text-lg">KONAB <span className="text-cyan-400 font-light">DIGITAL</span></span>
          </div>

          <h3 className={`font-bold text-white leading-tight ${variant === 'sidebar' ? 'text-xl' : 'text-2xl md:text-3xl'}`}>
            L'innovation à <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">portée de main</span>
          </h3>
          
          <p className={`text-slate-400 font-light max-w-md ${variant === 'sidebar' ? 'text-xs line-clamp-3' : 'text-sm'}`}>
            Expertise numérique, développement sur mesure et solutions technologiques fiables pour propulser votre entreprise vers le futur.
          </p>

          <button className="group/btn mt-2 flex items-center gap-2 bg-white/5 hover:bg-white/10 text-cyan-400 border border-cyan-500/30 px-5 py-2 rounded-full text-sm font-medium transition-all backdrop-blur-sm">
            Découvrir nos services
            <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Right Side: Visual Elements (Only for banner/card) */}
        {variant !== 'sidebar' && (
          <div className="hidden md:flex relative items-center justify-center w-1/3 h-full min-h-[140px]">
            {/* Floating Tech Elements */}
            <div className="absolute animate-[pulse_4s_ease-in-out_infinite]">
                <Cpu size={120} className="text-slate-800/50" />
            </div>
            
            {/* Hologram Center */}
            <div className="relative z-10 w-24 h-24 bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl border border-slate-700 shadow-2xl flex items-center justify-center transform rotate-12 group-hover:rotate-6 transition-transform duration-500">
                <div className="absolute inset-0 bg-cyan-500/10 blur-xl rounded-full"></div>
                <Zap size={40} className="text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]" fill="currentColor" />
                
                {/* Particles */}
                <Sparkles size={20} className="absolute -top-4 -right-4 text-blue-400 animate-bounce" />
            </div>
            
            {/* Floating Badge */}
            <div className="absolute bottom-0 right-0 bg-blue-600/90 backdrop-blur text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg transform translate-y-2 translate-x-2">
                #1 TECH
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KonabDigitalAd;