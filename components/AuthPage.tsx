import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { ArrowRight, Loader2, Sparkles } from 'lucide-react';

interface Props {
  onLogin: (user: User) => void;
}

const PandaAvatar = ({ mousePos }: { mousePos: { x: number, y: number } }) => {
  const { x, y } = mousePos;

  // Colors based on the provided image
  const furDark = "#0f172a"; // Darker slate/black
  const furWhite = "#ffffff";
  const strokeColor = "#cbd5e1"; 
  const innerEarColor = "#c084fc"; // Purple for inner ears
  const beanbagColor = "#7c3aed";
  const beanbagDark = "#6d28d9";
  const controllerColor = "#334155";
  const btnColor = "#60a5fa";

  // Movement Multipliers (Increased for faster tracking as requested)
  // The head tracks the cursor
  const headTx = x * 22; 
  const headTy = y * 18;
  
  // The face features move within the head to simulate 3D rotation
  const faceTx = x * 14;
  const faceTy = y * 12;
  
  // Eyes track even more to look at the cursor
  const eyeTx = x * 18;
  const eyeTy = y * 14;

  return (
    <div className="w-72 h-72 mx-auto -mb-10 relative z-10 transition-transform duration-75 ease-out">
      <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-2xl overflow-visible">
        <defs>
            <filter id="soft-glow" x="-20%" y="-20%" width="140%" height="140%">
               <feGaussianBlur stdDeviation="4" result="blur" />
               <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <linearGradient id="beanbag-grad" x1="0%" y1="0%" x2="0%" y2="100%">
               <stop offset="0%" stopColor="#a78bfa" />
               <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
        </defs>

        {/* --- BEANBAG (Background) --- */}
        <g transform="translate(150, 225)">
           <path 
             d="M -95 0 C -105 -40 -65 -75 0 -75 C 65 -75 105 -40 95 0 C 90 55 115 65 85 75 C 45 85 -45 85 -85 75 C -115 65 -90 55 -95 0 Z" 
             fill="url(#beanbag-grad)" 
             stroke="#6d28d9"
             strokeWidth="3"
           />
           {/* Fold lines */}
           <path d="M -70 55 Q -60 25 -80 5" fill="none" stroke="#5b21b6" strokeWidth="2" opacity="0.3" />
           <path d="M 70 55 Q 60 25 80 5" fill="none" stroke="#5b21b6" strokeWidth="2" opacity="0.3" />
        </g>

        {/* --- BODY (Stationary base) --- */}
        <g transform="translate(150, 205)">
           {/* Legs */}
           <ellipse cx="-48" cy="55" rx="24" ry="20" fill={furDark} />
           <ellipse cx="48" cy="55" rx="24" ry="20" fill={furDark} />
           
           {/* Main Body */}
           <path d="M -58 45 C -65 0 -45 -55 0 -55 C 45 -55 65 0 58 45 C 52 65 -52 65 -58 45" fill={furWhite} />
           {/* Tummy Shadow */}
           <path d="M -42 45 Q 0 55 42 45" fill="none" stroke={strokeColor} strokeWidth="1" opacity="0.2" />
        </g>

        {/* --- HEAD GROUP (Moves with cursor) --- */}
        <g transform={`translate(${150 + headTx}, ${125 + headTy})`}>
            {/* Ears */}
            <circle cx="-70" cy="-60" r="30" fill={furDark} />
            <circle cx="70" cy="-60" r="30" fill={furDark} />
            {/* Inner Ear Detail - PURPLE as per image */}
            <circle cx="-70" cy="-60" r="16" fill={innerEarColor} />
            <circle cx="70" cy="-60" r="16" fill={innerEarColor} />

            {/* Head Shape - Wide & Cute */}
            <path 
                d="M -90 -25 
                   C -100 -80 -55 -110 0 -110 
                   C 55 -110 100 -80 90 -25 
                   C 85 45 55 70 0 70 
                   C -55 70 -85 45 -90 -25 Z" 
                fill={furWhite} 
                stroke={strokeColor}
                strokeWidth="0.5"
            />
            
            {/* Face Internal Group (Parallax movement) */}
            <g transform={`translate(${faceTx}, ${faceTy})`}>
                
                {/* Eye Patches - Angled slightly down-outwards */}
                <ellipse cx="-42" cy="-12" rx="30" ry="34" fill={furDark} transform="rotate(-18 -42 -12)" />
                <ellipse cx="42" cy="-12" rx="30" ry="34" fill={furDark} transform="rotate(18 42 -12)" />

                {/* Eyes (Track Cursor inside the patches) */}
                <g transform={`translate(${eyeTx}, ${eyeTy})`}>
                   {/* Left Eye */}
                   <circle cx="-40" cy="-10" r="13" fill="white" />
                   <circle cx="-40" cy="-10" r="8" fill="black" />
                   {/* Highlights */}
                   <circle cx="-36" cy="-14" r="3.5" fill="white" />
                   <circle cx="-42" cy="-6" r="1.5" fill="white" opacity="0.7" />

                   {/* Right Eye */}
                   <circle cx="40" cy="-10" r="13" fill="white" />
                   <circle cx="40" cy="-10" r="8" fill="black" />
                   {/* Highlights */}
                   <circle cx="44" cy="-14" r="3.5" fill="white" />
                   <circle cx="38" cy="-6" r="1.5" fill="white" opacity="0.7" />
                </g>

                {/* Nose */}
                <path d="M -9 32 Q 0 26 9 32 C 9 40 -9 40 -9 32" fill={furDark} />
                <ellipse cx="0" cy="34" rx="3" ry="1.5" fill="white" opacity="0.2" />

                {/* Mouth (Happy Open Smile - D shape) */}
                <path d="M -12 44 Q 0 44 12 44 Q 12 58 0 58 Q -12 58 -12 44" fill="#ef4444" stroke={furDark} strokeWidth="1.5" />
                <path d="M -8 54 Q 0 50 8 54" fill="none" stroke="#7f1d1d" strokeWidth="1" opacity="0.5" />

                {/* Blush */}
                <ellipse cx="-60" cy="20" rx="11" ry="7" fill="#fecaca" opacity="0.5" />
                <ellipse cx="60" cy="20" rx="11" ry="7" fill="#fecaca" opacity="0.5" />
            </g>
        </g>

        {/* --- ARMS & CONTROLLER (Overlay body, below head) --- */}
        <g transform="translate(150, 205)">
            {/* Arms holding controller */}
            <ellipse cx="-45" cy="-5" rx="16" ry="26" fill={furDark} transform="rotate(35 -45 -5)" />
            <ellipse cx="45" cy="-5" rx="16" ry="26" fill={furDark} transform="rotate(-35 45 -5)" />

            {/* Game Controller */}
            <g transform="translate(0, 15)">
               {/* Body */}
               <path 
                 d="M -38 -12 
                    C -48 -12 -54 0 -54 16 
                    C -54 28 -42 28 -32 22 
                    L 32 22 
                    C 42 28 54 28 54 16 
                    C 54 0 48 -12 38 -12 Z" 
                 fill={controllerColor} 
                 stroke="#1e293b" 
                 strokeWidth="1.5"
               />
               {/* Buttons */}
               <circle cx="38" cy="4" r="3.5" fill={btnColor} />
               <circle cx="30" cy="11" r="3.5" fill="#ef4444" />
               <circle cx="46" cy="11" r="3.5" fill="#22c55e" />
               <circle cx="38" cy="18" r="3.5" fill="#eab308" />

               {/* D-Pad */}
               <path d="M -38 4 L -38 20 M -46 12 L -30 12" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
            </g>
        </g>

      </svg>
    </div>
  );
};

const AuthPage: React.FC<Props> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
          // Normalize mouse position -1 to 1
          const x = Math.min(Math.max((e.clientX / window.innerWidth) * 2 - 1, -1), 1);
          const y = Math.min(Math.max((e.clientY / window.innerHeight) * 2 - 1, -1), 1);
          setMousePos({ x, y });
      };

      window.addEventListener('mousemove', handleMouseMove);
      return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsLoading(true);

    setTimeout(() => {
        const userId = 'user_' + Date.now();
        const newUser: User = {
            id: userId,
            name: name.trim(),
            email: '', 
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`
        };

        localStorage.setItem('resumatch_session', JSON.stringify(newUser));
        
        const storedUsers = localStorage.getItem('resumatch_users');
        const users: any[] = storedUsers ? JSON.parse(storedUsers) : [];
        users.push(newUser);
        localStorage.setItem('resumatch_users', JSON.stringify(users));

        onLogin(newUser);
    }, 800);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden bg-slate-950">
      
      {/* --- Starry Background --- */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full" 
               style={{ 
                 backgroundImage: 'radial-gradient(1.5px 1.5px at 20px 30px, #ffffff, rgba(0,0,0,0)), radial-gradient(1.5px 1.5px at 40px 70px, #ffffff, rgba(0,0,0,0)), radial-gradient(2px 2px at 90px 40px, #ffffff, rgba(0,0,0,0)), radial-gradient(2px 2px at 160px 120px, #ffffff, rgba(0,0,0,0))', 
                 backgroundSize: '300px 300px', 
                 backgroundRepeat: 'repeat' 
               }}>
          </div>
      </div>
      <div className="absolute top-[-20%] left-[-10%] w-[80%] h-[80%] bg-gradient-to-br from-teal-500/10 via-emerald-500/10 to-transparent rounded-full blur-[100px] animate-pulse pointer-events-none"></div>
      
      <div className="max-w-[420px] w-full pt-20 relative z-10">
        
        <PandaAvatar mousePos={mousePos} />

        <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden animate-fade-in relative z-20 border border-white/20 dark:border-slate-700/50 transform transition-all hover:scale-[1.01]">
            <div className="p-8 pt-12 pb-10 text-center">
              
              <h1 className="text-3xl font-extrabold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-emerald-500 to-teal-400 tracking-tight">
                Hi, I'm Panda!
              </h1>
              <p className="text-slate-600 dark:text-slate-300 mb-8 font-medium">
                Ready to level up your resume?
              </p>

               <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="relative group">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl blur opacity-25 group-focus-within:opacity-75 transition duration-300"></div>
                      <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="relative w-full px-5 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none text-center text-lg font-semibold text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 shadow-sm transition-all"
                        placeholder="Enter your name..."
                        autoFocus
                      />
                  </div>

                  <button 
                    type="submit"
                    disabled={!name.trim() || isLoading}
                    className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold text-lg transition-all shadow-lg shadow-emerald-500/20 flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.98]"
                  >
                    {isLoading ? <Loader2 className="animate-spin" size={24} /> : <>Let's Build Your Resume <ArrowRight size={20} /></>}
                  </button>
               </form>

            </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;