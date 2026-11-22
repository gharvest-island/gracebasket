import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'motion/react';
import { ShoppingBasket, Target, TrendingUp, HandCoins } from 'lucide-react';
import { useCampaign } from '../hooks/useCampaign';

// Naira currency formatting, e.g. ₦3,000,000
const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
});

/** Smoothly counts from the previous value to the new one. */
const AnimatedNumber: React.FC<{
  value: number;
  format?: (n: number) => string;
}> = ({ value, format = (n) => Math.round(n).toLocaleString('en-NG') }) => {
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    const controls = animate(previous.current, value, {
      duration: 1.1,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(v),
    });
    previous.current = value;
    return () => controls.stop();
  }, [value]);

  return <>{format(display)}</>;
};

export const ProgressSection: React.FC = () => {
  const { data, loading } = useCampaign();
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: '-80px' });

  const { fundraisingTarget, amountContributed, costPerBasket } = data;

  // Derived figures — all recomputed automatically on every Firebase update.
  const basketsAchieved = Math.floor(amountContributed / costPerBasket);
  const basketTarget = Math.floor(fundraisingTarget / costPerBasket);
  const rawPercent = (amountContributed / fundraisingTarget) * 100;
  // Bar and headline percentage are capped at 100%, amounts are not.
  const percent = Math.min(100, Math.max(0, rawPercent));
  const percentLabel =
    percent > 0 && percent < 10
      ? (Math.round(percent * 10) / 10).toLocaleString('en-NG')
      : Math.round(percent).toLocaleString('en-NG');

  return (
    <section
      id="progress"
      ref={sectionRef}
      className="relative px-3 sm:px-6 md:px-10 pt-2 pb-10 md:pb-14"
    >
      <div className="relative max-w-7xl mx-auto rounded-[28px] sm:rounded-[36px] md:rounded-[44px] overflow-hidden bg-[#0B192C] border border-[#0B192C]/20 shadow-2xl p-6 sm:p-10 md:p-14 text-white">
        {/* Soft gold glow accents */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#D4AF37]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 w-80 h-80 rounded-full bg-[#D4AF37]/10 blur-3xl" />

        {/* Header */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/5 backdrop-blur-md border border-[#D4AF37]/50 text-[#D4AF37] text-xs sm:text-sm font-bold mb-5 shadow-md">
            <TrendingUp className="w-4 h-4 stroke-[2.2]" />
            <span>Live Fundraising Tracker</span>
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
            2026 Grace Basket{' '}
            <span className="font-editorial italic font-normal text-[#D4AF37]">
              Campaign
            </span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl">
            Every {naira.format(costPerBasket)} fills one Grace Basket and feeds
            one family this Christmas.
          </p>
        </div>

        {/* Basket statistics — the headline numbers */}
        <div
          className={`relative z-10 mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-3xl mx-auto transition-opacity duration-500 ${
            loading ? 'opacity-60 animate-pulse' : 'opacity-100'
          }`}
        >
          <div className="rounded-3xl bg-white/5 border border-[#D4AF37]/30 backdrop-blur-md p-6 sm:p-8 flex flex-col items-center text-center">
            <div className="w-11 h-11 rounded-full bg-[#D4AF37] flex items-center justify-center mb-3.5 shadow-lg">
              <ShoppingBasket className="w-5.5 h-5.5 text-[#0B192C]" />
            </div>
            <span className="text-5xl sm:text-6xl md:text-7xl font-black text-[#D4AF37] tracking-tight leading-none">
              <AnimatedNumber value={basketsAchieved} />
            </span>
            <span className="mt-2.5 text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-300">
              Baskets Achieved
            </span>
          </div>

          <div className="rounded-3xl bg-white/5 border border-white/15 backdrop-blur-md p-6 sm:p-8 flex flex-col items-center text-center">
            <div className="w-11 h-11 rounded-full bg-white/10 border border-[#D4AF37]/40 flex items-center justify-center mb-3.5">
              <Target className="w-5.5 h-5.5 text-[#D4AF37]" />
            </div>
            <span className="text-5xl sm:text-6xl md:text-7xl font-black text-white tracking-tight leading-none">
              <AnimatedNumber value={basketTarget} />
            </span>
            <span className="mt-2.5 text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-300">
              Total Basket Target
            </span>
          </div>
        </div>

        {/* Fundraising progress bar */}
        <div className="relative z-10 mt-8 sm:mt-10 max-w-3xl mx-auto">
          <div className="flex items-end justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 min-w-0">
              <HandCoins className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span className="text-sm sm:text-base font-bold text-white truncate">
                <AnimatedNumber
                  value={amountContributed}
                  format={(n) => naira.format(Math.round(n))}
                />{' '}
                <span className="text-slate-400 font-medium">raised</span>
              </span>
            </div>
            <span className="text-sm sm:text-base font-black text-[#D4AF37] shrink-0">
              {percentLabel}%
            </span>
          </div>

          <div
            className="h-4 sm:h-5 rounded-full bg-white/10 border border-white/15 overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.round(percent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Fundraising progress"
          >
            <motion.div
              className="relative h-full rounded-full bg-gradient-to-r from-[#b8962e] via-[#D4AF37] to-[#f0d978] shadow-[0_0_14px_rgba(212,175,55,0.55)]"
              initial={{ width: 0 }}
              animate={{ width: inView ? `${percent}%` : 0 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {percent > 0 && (
                <span
                  className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 translate-x-[2px] sm:h-5 sm:w-5"
                  aria-hidden="true"
                >
                  <motion.span
                    className="absolute inset-0 rounded-full bg-[#f0d978]/55"
                    animate={{ scale: [1, 2.1, 2.1], opacity: [0.45, 0, 0] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      times: [0, 0.65, 1],
                      ease: 'easeOut',
                    }}
                  />
                  <motion.span
                    className="absolute inset-0 rounded-full bg-[#f0d978]/70"
                    animate={{ scale: [1, 1.55, 1], opacity: [0.7, 0.25, 0.7] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      times: [0, 0.5, 1],
                      ease: 'easeInOut',
                    }}
                  />
                  <span className="absolute inset-[2px] rounded-full border border-[#fff7c2]/70 bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.45)] sm:inset-[2.5px]" />
                </span>
              )}
            </motion.div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
            <span className="text-slate-400 font-medium">
              Amount Raised:{' '}
              <span className="text-white font-bold">
                {naira.format(amountContributed)}
              </span>
            </span>
            <span className="text-slate-400 font-medium text-right">
              Target:{' '}
              <span className="text-white font-bold">
                {naira.format(fundraisingTarget)}
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
