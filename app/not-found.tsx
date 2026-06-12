import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="fixed inset-0 z-[999] bg-[#050505] flex flex-col items-center justify-center overflow-hidden font-body text-on-background">
      
      {/* Subtle Grid Background */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.02]" 
        style={{ 
          backgroundImage: "linear-gradient(rgba(255, 255, 255, 1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 1) 1px, transparent 1px)", 
          backgroundSize: "60px 60px" 
        }} 
      />

      {/* Top right close button */}
      <Link 
        href="/" 
        className="absolute top-8 right-8 md:top-12 md:right-12 w-12 h-12 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors border border-white/10 group z-50"
        aria-label="Return Home"
      >
        <span className="w-5 h-[1.5px] bg-white absolute rotate-45 group-hover:scale-110 transition-transform duration-300" />
        <span className="w-5 h-[1.5px] bg-white absolute -rotate-45 group-hover:scale-110 transition-transform duration-300" />
      </Link>

      {/* Main Content */}
      <div className="relative flex flex-col items-center text-center z-10 px-6 max-w-2xl w-full">
        
        {/* 404 Container */}
        <div className="relative mb-12 select-none">
          <h1 className="text-[clamp(8rem,25vw,18rem)] font-display font-black leading-none tracking-tighter text-white">
            404
          </h1>
          <span className="absolute top-[10%] right-[-1rem] md:right-[-3rem] text-[8px] md:text-[10px] font-mono tracking-[0.4em] text-on-surface-variant uppercase">
            SYSTEM_FAILURE
          </span>
        </div>

        {/* Messaging */}
        <div className="flex flex-col gap-6 items-center">
          <h2 className="text-xl md:text-2xl font-bold uppercase tracking-[0.2em] text-white">
            VOID_DETECTION
          </h2>
          <p className="text-sm md:text-base text-on-surface-variant leading-relaxed max-w-md font-medium">
            The requested architectural node has been decommissioned or relocated within our digital ecosystem. The archive you seek exists outside current dimensional parameters.
          </p>
        </div>

        {/* CTA */}
        <div className="mt-12">
          <Link 
            href="/" 
            className="group relative inline-flex items-center gap-3 bg-white/90 text-black px-8 py-4 rounded-xl text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] transition-all hover:bg-white hover:scale-105"
          >
            BACK TO STUDIO
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>

      {/* Bottom Watermarks */}
      <div className="absolute bottom-8 left-8 text-[8px] md:text-[10px] font-mono tracking-widest text-on-surface-variant/40 uppercase hidden sm:block">
        LAT: 34.0522° N | LONG: 118.2437° W
      </div>
      <div className="absolute bottom-8 right-8 text-[8px] md:text-[10px] font-mono tracking-widest text-on-surface-variant/40 uppercase hidden sm:block">
        PROTOCOL: ARCHIVE_V2.0
      </div>

    </div>
  );
}
