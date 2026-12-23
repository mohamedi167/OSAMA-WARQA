import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BURGUNDY_PAPER_BG,
  ENVELOPE_GOLD_LINING,
  GOLD_WAX_CREST,
  type InvitationData,
} from '../types/invitation';
import { CornerFlourish, FingerprintSealSvg, GoldPetals } from './Ornaments';

interface EnvelopeOverlayProps {
  data: InvitationData;
  onStartOpen: () => void;
  onCompleteOpen: () => void;
}

type Stage = 'closed' | 'glowing' | 'opening' | 'exiting';

export function EnvelopeOverlay({
  data,
  onStartOpen,
  onCompleteOpen,
}: EnvelopeOverlayProps) {
  const [stage, setStage] = useState<Stage>('closed');

  const handleTouchSeal = () => {
    if (stage !== 'closed') return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(35);
      } catch {
        // ignore unsupported vibration
      }
    }
    setStage('glowing');
    onStartOpen();

    window.setTimeout(() => {
      setStage('opening');
    }, 520);

    window.setTimeout(() => {
      setStage('exiting');
    }, 2150);

    window.setTimeout(() => {
      onCompleteOpen();
    }, 2750);
  };

  const isFlapOpen = stage === 'opening' || stage === 'exiting';
  const isCardRising = stage === 'opening' || stage === 'exiting';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: stage === 'exiting' ? 0 : 1 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-40 overflow-hidden bg-[#5D0B1D] select-none"
        role="region"
        aria-label="ظرف دعوة الفرح"
      >
        {/* Full-screen handmade burgundy cotton paper background */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${BURGUNDY_PAPER_BG})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#3E0613]/65 via-[#6D0F24]/25 to-[#31040F]/80" />

        {/* Subtle outer stationary border filling the full screen */}
        <div className="pointer-events-none absolute inset-3 sm:inset-5 border border-[#D4AF37]/25" />
        <CornerFlourish className="pointer-events-none absolute top-3 right-3 sm:top-5 sm:right-5 w-16 h-16 sm:w-20 sm:h-20 opacity-55" />
        <CornerFlourish className="pointer-events-none absolute top-3 left-3 sm:top-5 sm:left-5 w-16 h-16 sm:w-20 sm:h-20 -scale-x-100 opacity-55" />
        <CornerFlourish className="pointer-events-none absolute bottom-3 right-3 sm:bottom-5 sm:right-5 w-16 h-16 sm:w-20 sm:h-20 -scale-y-100 opacity-55" />
        <CornerFlourish className="pointer-events-none absolute bottom-3 left-3 sm:bottom-5 sm:left-5 w-16 h-16 sm:w-20 sm:h-20 -scale-100 opacity-55" />

        {/* Drifting gold petals appear as the envelope opens */}
        {isFlapOpen && <GoldPetals count={8} className="absolute inset-0 z-30" />}

        {/* Full-viewport 3D Envelope Shell */}
        <div className="relative h-full w-full flex items-center justify-center envelope-perspective">
          <div className="relative w-full h-full max-w-[920px] max-h-[1180px] preserve-3d overflow-hidden sm:rounded-sm sm:h-[92vh] sm:w-[92vw] sm:shadow-[0_40px_110px_rgba(0,0,0,0.75)]">
            {/* Interior back wall lined with antique gold Arabesque pattern */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${ENVELOPE_GOLD_LINING})` }}
            />
            <div className="absolute inset-0 bg-[#3B0613]/28" />

            {/* Inner Invitation Card rising gracefully out of the envelope */}
            <motion.div
              initial={{ y: '8%', opacity: 0.92, scale: 0.96 }}
              animate={
                isCardRising
                  ? { y: '-26%', opacity: 1, scale: 1 }
                  : { y: '8%', opacity: 0.92, scale: 0.96 }
              }
              transition={{
                delay: isCardRising ? 0.32 : 0,
                duration: 1.25,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute inset-x-5 sm:inset-x-10 top-[18%] bottom-[12%] z-10 rounded-xs bg-[#650D21] border border-[#D4AF37]/55 shadow-[0_24px_65px_rgba(0,0,0,0.7)] flex flex-col items-center justify-center text-center px-6"
              style={{
                backgroundImage: `url(${BURGUNDY_PAPER_BG})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="absolute inset-2.5 border border-[#D4AF37]/35 pointer-events-none" />
              <p className="text-xs sm:text-sm tracking-wide text-[#F2D985]/85 mb-3">
                دعوة زفاف
              </p>
              <h2 className="font-ruqaa text-4xl sm:text-6xl gold-foil-text leading-snug">
                {data.groomName} <span className="font-amiri text-3xl sm:text-5xl mx-1">&</span> {data.brideName}
              </h2>
              <div className="w-28 h-px gold-hairline mt-5" />
            </motion.div>

            {/* Left & Right folded envelope wings */}
            <div
              className="absolute inset-0 z-20 pointer-events-none"
              style={{
                clipPath: 'polygon(0 0, 50% 51%, 0 100%)',
                background:
                  'linear-gradient(125deg, #620C20 0%, #4E0818 68%, #3B0511 100%)',
              }}
            />
            <div
              className="absolute inset-0 z-20 pointer-events-none"
              style={{
                clipPath: 'polygon(100% 0, 50% 51%, 100% 100%)',
                background:
                  'linear-gradient(235deg, #620C20 0%, #4E0818 68%, #3B0511 100%)',
              }}
            />

            {/* Bottom envelope pocket flap */}
            <div
              className="absolute inset-0 z-20 pointer-events-none drop-shadow-[0_-10px_28px_rgba(0,0,0,0.45)]"
              style={{
                clipPath: 'polygon(0 100%, 50% 47%, 100% 100%)',
                background:
                  'linear-gradient(180deg, #741128 0%, #590B1D 52%, #470715 100%)',
              }}
            >
              <div className="absolute inset-0 border-b border-[#D4AF37]/25" />
            </div>

            {/* Subtle diagonal gold fold seams for tactile envelope realism */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full z-20 pointer-events-none opacity-40"
              aria-hidden="true"
            >
              <line x1="0" y1="100" x2="50" y2="47" stroke="#D4AF37" strokeWidth="0.22" />
              <line x1="100" y1="100" x2="50" y2="47" stroke="#D4AF37" strokeWidth="0.22" />
            </svg>

            {/* 3D Hinged Top Triangular Flap */}
            <motion.div
              initial={{ rotateX: 0 }}
              animate={{ rotateX: isFlapOpen ? -176 : 0 }}
              transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'top center' }}
              className="absolute inset-x-0 top-0 h-[56%] z-30 preserve-3d pointer-events-none"
            >
              {/* Outer burgundy velvet face of flap */}
              <div
                className="absolute inset-0 backface-hidden drop-shadow-[0_18px_36px_rgba(0,0,0,0.58)]"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 98%)',
                  background:
                    'linear-gradient(180deg, #4B0716 0%, #6D0F24 62%, #7D142B 100%)',
                }}
              >
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full opacity-55"
                  aria-hidden="true"
                >
                  <polyline
                    points="0,0 50,97 100,0"
                    fill="none"
                    stroke="#D4AF37"
                    strokeWidth="0.38"
                  />
                </svg>
              </div>

              {/* Inner gold Arabesque lining face shown when flap flips upward */}
              <div
                className="absolute inset-0 backface-hidden"
                style={{
                  transform: 'rotateX(180deg)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 98%)',
                  backgroundImage: `url(${ENVELOPE_GOLD_LINING})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              />
            </motion.div>

            {/* Centered Pulsing Gold Wax Fingerprint Seal & Prompt */}
            <motion.div
              animate={
                isFlapOpen
                  ? { opacity: 0, scale: 1.25, y: -24 }
                  : { opacity: 1, scale: 1, y: 0 }
              }
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className={`absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 z-40 flex flex-col items-center ${
                isFlapOpen ? 'pointer-events-none' : ''
              }`}
            >
              {/* Expanding luminous ring on touch */}
              <div className="relative flex items-center justify-center">
                {stage === 'glowing' && (
                  <>
                    <motion.span
                      initial={{ scale: 0.9, opacity: 0.85 }}
                      animate={{ scale: 2.15, opacity: 0 }}
                      transition={{ duration: 0.75, ease: 'easeOut' }}
                      className="absolute w-32 h-32 sm:w-36 sm:h-36 rounded-full border-2 border-[#FFF1BE]"
                    />
                    <motion.span
                      initial={{ scale: 0.95, opacity: 0.7 }}
                      animate={{ scale: 1.7, opacity: 0 }}
                      transition={{ duration: 0.65, ease: 'easeOut' }}
                      className="absolute w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-[#F2D985]/35 blur-md"
                    />
                  </>
                )}

                <button
                  type="button"
                  onClick={handleTouchSeal}
                  aria-label={data.envelopePrompt}
                  className={`relative w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFF1BE] transition-transform active:scale-95 ${
                    stage === 'closed' ? 'seal-breathe' : 'scale-105'
                  }`}
                >
                  {/* Seamless circular crop of the studio antique gold wax seal */}
                  <span
                    className="absolute inset-0 rounded-full overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.68)]"
                    style={{
                      background:
                        'radial-gradient(circle at 32% 28%, #FFF0BA 0%, #D4AF37 45%, #8C6812 100%)',
                    }}
                  >
                    <img
                      src={GOLD_WAX_CREST}
                      alt="ختم ذهبي"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover scale-[1.52] opacity-95"
                    />
                    <span
                      className={`absolute inset-0 rounded-full transition-opacity duration-500 ${
                        stage === 'glowing'
                          ? 'opacity-100 bg-[radial-gradient(circle,rgba(255,246,204,0.65)_0%,rgba(212,175,55,0.22)_60%,transparent_100%)]'
                          : 'opacity-0'
                      }`}
                    />
                  </span>

                  {/* Illuminated fingerprint emblem */}
                  <span className="relative z-10 w-full h-full flex items-center justify-center">
                    <FingerprintSealSvg glowing={stage === 'glowing'} />
                  </span>
                </button>
              </div>

              {/* Quiet Arabic instruction beneath seal */}
              <motion.button
                type="button"
                onClick={handleTouchSeal}
                animate={{
                  opacity: stage === 'glowing' ? 1 : [0.78, 1, 0.78],
                }}
                transition={{
                  duration: 2.6,
                  repeat: stage === 'glowing' ? 0 : Infinity,
                  ease: 'easeInOut',
                }}
                className="mt-7 px-4 min-h-[44px] text-base sm:text-lg text-[#F6E7BD] tracking-wide cursor-pointer whitespace-nowrap drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
              >
                {data.envelopePrompt}
              </motion.button>
            </motion.div>

            {/* Subtle couple preview hint along very top of closed envelope */}
            <motion.div
              animate={{ opacity: isFlapOpen ? 0 : 0.85 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none absolute top-8 sm:top-11 inset-x-0 z-30 text-center px-6"
            >
              <p className="text-xs sm:text-sm text-[#F2D985]/80 tracking-wide">
                دعوة خاصة لحضور حفل زفاف
              </p>
              <p className="font-ruqaa text-2xl sm:text-3xl gold-foil-text mt-1">
                {data.groomName} <span className="font-amiri text-xl sm:text-2xl">&</span> {data.brideName}
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
