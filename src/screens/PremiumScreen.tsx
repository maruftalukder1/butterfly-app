import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, Minus, Sparkles } from "lucide-react";
import { ButterflyLogo } from "../components/ButterflyLogo";
import { BillingCycle, startDemoCheckout } from "../services/billing";

interface PremiumScreenProps {
  credits: number;
  onBack: () => void;
}

const COMPARISON_ROWS = [
  {
    feature: "Unlimited AI Tutor messages",
    free: false,
    premium: true,
  },
  {
    feature: "Real-time speaking & phrasing tips",
    free: true,
    premium: true,
  },
  {
    feature: "All 6 target languages & café lessons",
    free: false,
    premium: true,
  },
  {
    feature: "Custom vocabulary & streak protection",
    free: false,
    premium: true,
  },
  {
    feature: "Priority response speed",
    free: false,
    premium: true,
  },
];

export function PremiumScreen({ credits, onBack }: PremiumScreenProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [billing, setBilling] = useState<BillingCycle>("yearly");
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, []);

  const handleCheckout = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const result = await startDemoCheckout(billing);
      setCheckoutMessage(result.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="relative flex flex-col h-full overflow-hidden">
      {/* Scrollable Content with Sticky Header */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto phone-scroll"
      >
        <header className="sticky top-0 z-30 aurora-sticky-header px-5 pt-4 pb-3 grid grid-cols-[44px_1fr_44px] items-center gap-2 caret-transparent">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="w-11 h-11 rounded-full bg-white/95 flex items-center justify-center text-[#18182B] shadow-[0_8px_20px_-6px_rgba(102,88,176,0.18)] hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <h1 className="text-[16px] font-bold text-[#18182B] text-center">
            Butterfly Premium
          </h1>

          <div className="w-11" />
        </header>

        <div className="px-5 pt-2 pb-36 max-w-[540px] mx-auto space-y-5">
          {/* Gradient Premium Hero Card */}
          <section className="aurora-premium-card rounded-[28px] p-6 text-white relative overflow-hidden">
            <div
              className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/15 blur-2xl pointer-events-none"
              aria-hidden="true"
            />
            <div className="relative flex items-center gap-4">
              <div className="w-16 h-16 rounded-[22px] bg-white/95 flex items-center justify-center shadow-[0_8px_20px_rgba(45,25,112,0.24)] shrink-0">
                <ButterflyLogo size="lg" />
              </div>
              <div>
                <p className="text-[12.5px] font-semibold text-white/90">
                  {`${credits} free credits currently remaining`}
                </p>
                <h2 className="text-[22px] font-extrabold tracking-tight leading-snug mt-0.5 text-white drop-shadow-[0_1px_2px_rgba(45,25,112,0.2)]">
                  Speak freely with Butterfly
                </h2>
              </div>
            </div>
          </section>

          {/* Monthly / Yearly Price Toggle */}
          <section className="space-y-3">
            <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-white/90 ring-1 ring-[#EAE6FB] shadow-sm">
              <button
                type="button"
                onClick={() => {
                  setBilling("monthly");
                  setCheckoutMessage(null);
                }}
                className={`min-h-[46px] rounded-xl text-[14px] font-bold transition-all cursor-pointer ${
                  billing === "monthly"
                    ? "aurora-btn-primary !shadow-sm"
                    : "text-[#5C5B75] hover:text-[#18182B]"
                }`}
              >
                Monthly
              </button>

              <button
                type="button"
                onClick={() => {
                  setBilling("yearly");
                  setCheckoutMessage(null);
                }}
                className={`min-h-[46px] rounded-xl text-[14px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  billing === "yearly"
                    ? "aurora-btn-primary !shadow-sm"
                    : "text-[#5C5B75] hover:text-[#18182B]"
                }`}
              >
                <span>Yearly</span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[12px] font-bold ${
                    billing === "yearly"
                      ? "bg-white/20 text-white"
                      : "bg-[#EFEAFF] text-[#7C5CFF]"
                  }`}
                >
                  <ButterflyLogo size="xs" className="!w-3.5 !h-3.5" />
                  <span>Best Value</span>
                </span>
              </button>
            </div>

            {/* Price Cards */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBilling("monthly")}
                className={`aurora-glass-card rounded-[24px] p-4 text-left transition-all cursor-pointer ${
                  billing === "monthly"
                    ? "ring-2 ring-[#7C5CFF]"
                    : "opacity-85 hover:opacity-100"
                }`}
              >
                <p className="text-[13px] font-bold text-[#6E6D89]">Monthly</p>
                <p className="text-[22px] font-extrabold text-[#18182B] mt-1 tabular-nums">
                  $9.99
                </p>
                <p className="text-[12px] text-[#7C7B96]">per month</p>
              </button>

              <button
                type="button"
                onClick={() => setBilling("yearly")}
                className={`aurora-glass-card rounded-[24px] p-4 text-left transition-all cursor-pointer relative ${
                  billing === "yearly"
                    ? "ring-2 ring-[#7C5CFF] bg-gradient-to-br from-white to-[#F5F1FF]"
                    : "opacity-85 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[13px] font-bold text-[#7C5CFF]">Yearly</p>
                  <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#5B3FD9]">
                    Save 50%
                  </span>
                </div>
                <p className="text-[22px] font-extrabold text-[#18182B] mt-1 tabular-nums">
                  $59.99
                </p>
                <p className="text-[12px] text-[#7C7B96] tabular-nums">
                  $4.99 / month
                </p>
              </button>
            </div>
          </section>

          {/* Free vs Butterfly Premium Comparison */}
          <section className="aurora-glass-card rounded-[26px] p-5">
            <div className="grid grid-cols-[1fr_54px_70px] items-center pb-3 border-b border-[#EFECFA] text-[12.5px] font-bold text-[#6E6D89]">
              <span>Features</span>
              <span className="text-center">Free</span>
              <span className="text-center text-[#7C5CFF]">Premium</span>
            </div>

            <div className="divide-y divide-[#F3F1FA]">
              {COMPARISON_ROWS.map((row) => (
                <div
                  key={row.feature}
                  className="grid grid-cols-[1fr_54px_70px] items-center py-3 gap-2"
                >
                  <span className="text-[14px] font-medium text-[#18182B] leading-snug">
                    {row.feature}
                  </span>
                  <div className="flex justify-center">
                    {row.free ? (
                      <span className="w-6 h-6 rounded-full bg-[#E9FAF2] text-[#2EC486] flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <Minus className="w-4 h-4 text-[#C2C0D4]" />
                    )}
                  </div>
                  <div className="flex justify-center">
                    <span className="w-6 h-6 rounded-full bg-[#F2EEFF] text-[#7C5CFF] flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Demo Checkout Confirmation */}
          {checkoutMessage && (
            <div className="rounded-[22px] bg-[#EFEAFF] p-4 ring-1 ring-[#D7CCFE] flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#7C5CFF] shrink-0 mt-0.5" />
              <div>
                <p className="text-[14px] font-bold text-[#3D27A6]">
                  Checkout coming soon
                </p>
                <p className="text-[13.5px] text-[#53469C] mt-0.5 leading-relaxed">
                  {checkoutMessage}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fixed Bottom CTA */}
      <footer className="shrink-0 z-20 px-5 pt-2 pb-5 aurora-sticky-header border-t border-white/70">
        <div className="max-w-[540px] mx-auto">
          <button
            type="button"
            onClick={() => void handleCheckout()}
            disabled={isProcessing}
            className="w-full min-h-[52px] px-6 rounded-[24px] aurora-btn-primary font-bold text-[14px] sm:text-[15px] active:scale-[0.98] disabled:opacity-70 transition-all cursor-pointer whitespace-nowrap"
          >
            {billing === "yearly"
              ? "Upgrade to Premium — $59.99/yr"
              : "Upgrade to Premium — $9.99/mo"}
          </button>
        </div>
      </footer>
    </div>
  );
}
