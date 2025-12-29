import { useState } from "react";
import { useLocation } from "wouter";
import { usePlanner } from "@/hooks/use-navi-data";
import { Loader2, ArrowLeft, Check, Sparkles, MapPin, Clock, Ticket } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Types for the wizard steps
type Step = 'WHO' | 'MOOD' | 'BUDGET' | 'AREA' | 'RESULTS';

interface PlannerState {
  who: string;
  mood: string;
  budget: number;
  area: string;
  vouchers: boolean;
}

export default function Planner() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<Step>('WHO');
  const [state, setState] = useState<PlannerState>({
    who: '',
    mood: '',
    budget: 2,
    area: 'Any',
    vouchers: false,
  });

  const { mutate: generatePlan, isPending, data: plans } = usePlanner();

  const handleNext = () => {
    if (step === 'WHO') setStep('MOOD');
    else if (step === 'MOOD') setStep('BUDGET');
    else if (step === 'BUDGET') setStep('AREA');
    else if (step === 'AREA') {
      generatePlan(state, {
        onSuccess: () => setStep('RESULTS'),
      });
    }
  };

  const handleBack = () => {
    if (step === 'WHO') setLocation("/");
    else if (step === 'MOOD') setStep('WHO');
    else if (step === 'BUDGET') setStep('MOOD');
    else if (step === 'AREA') setStep('BUDGET');
    else if (step === 'RESULTS') setStep('AREA');
  };

  // --- SELECTION COMPONENT ---
  const SelectionGrid = ({ options, current, onSelect }: any) => (
    <div className="grid grid-cols-2 gap-4 mt-6">
      {options.map((opt: any) => (
        <button
          key={opt.value}
          onClick={() => onSelect(opt.value)}
          className={cn(
            "p-6 rounded-2xl border-2 text-left transition-all duration-200 flex flex-col items-center justify-center gap-3 aspect-square",
            current === opt.value
              ? "border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10"
              : "border-gray-100 bg-white hover:border-gray-200 text-gray-500 hover:bg-gray-50"
          )}
        >
          <span className="text-3xl">{opt.emoji}</span>
          <span className="font-semibold font-display text-sm">{opt.label}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-secondary flex flex-col">
      {/* Header */}
      <div className="p-6 flex items-center justify-between">
        <button onClick={handleBack} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
          {step === 'RESULTS' ? 'Your Plan' : 'Planner'}
        </span>
        <div className="w-10" /> {/* spacer */}
      </div>

      <main className="flex-1 px-6 max-w-lg mx-auto w-full pb-10">
        <AnimatePresence mode="wait">
          {/* STEP 1: WHO */}
          {step === 'WHO' && (
            <motion.div
              key="who"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-3xl font-bold font-display text-center mb-2">Who are you with?</h2>
              <p className="text-center text-muted-foreground mb-8">Tell us about your group.</p>
              
              <SelectionGrid
                current={state.who}
                onSelect={(val: string) => { setState({...state, who: val}); setTimeout(() => setStep('MOOD'), 300); }}
                options={[
                  { value: 'friends', label: 'Friends', emoji: '👯‍♀️' },
                  { value: 'couple', label: 'Couple', emoji: '❤️' },
                  { value: 'family', label: 'Family', emoji: '👨‍👩‍👧‍👦' },
                  { value: 'solo', label: 'Solo', emoji: '🧘' },
                ]}
              />
            </motion.div>
          )}

          {/* STEP 2: MOOD */}
          {step === 'MOOD' && (
            <motion.div
              key="mood"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-3xl font-bold font-display text-center mb-2">What's the vibe?</h2>
              <p className="text-center text-muted-foreground mb-8">Pick a mood for today.</p>
              
              <SelectionGrid
                current={state.mood}
                onSelect={(val: string) => { setState({...state, mood: val}); setTimeout(() => setStep('BUDGET'), 300); }}
                options={[
                  { value: 'chill', label: 'Chill', emoji: '☕️' },
                  { value: 'party', label: 'Party', emoji: '🎉' },
                  { value: 'fancy', label: 'Fancy', emoji: '🎩' },
                  { value: 'active', label: 'Active', emoji: '🏃‍♂️' },
                ]}
              />
            </motion.div>
          )}

          {/* STEP 3: BUDGET */}
          {step === 'BUDGET' && (
            <motion.div
              key="budget"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="text-center"
            >
              <h2 className="text-3xl font-bold font-display mb-2">How much to spend?</h2>
              <p className="text-muted-foreground mb-12">Price range per person.</p>
              
              <div className="flex flex-col gap-4">
                {[1, 2, 3].map((level) => (
                  <button
                    key={level}
                    onClick={() => { setState({...state, budget: level}); setTimeout(() => setStep('AREA'), 300); }}
                    className={cn(
                      "w-full p-6 rounded-2xl border-2 transition-all flex items-center justify-between group",
                      state.budget === level
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-gray-100 bg-white hover:border-gray-200"
                    )}
                  >
                     <span className="font-bold text-xl flex gap-1">
                       {Array(level).fill('$').map((_, i) => <span key={i}>$</span>)}
                     </span>
                     <span className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
                       {level === 1 ? 'Budget friendly' : level === 2 ? 'Moderate' : 'High end'}
                     </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 4: AREA & GENERATE */}
          {step === 'AREA' && (
            <motion.div
              key="area"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-3xl font-bold font-display text-center mb-2">Final touches</h2>
              <p className="text-center text-muted-foreground mb-10">Almost there.</p>
              
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-6">
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block">Preferred Area</label>
                  <select 
                    className="w-full p-4 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-primary/20 text-foreground font-medium"
                    value={state.area}
                    onChange={(e) => setState({...state, area: e.target.value})}
                  >
                    <option value="Any">Anywhere in Doha</option>
                    <option value="West Bay">West Bay</option>
                    <option value="Pearl">The Pearl</option>
                    <option value="Msheireb">Msheireb</option>
                    <option value="Lusail">Lusail</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center">
                      <Ticket className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-sm">Vouchers only</p>
                      <p className="text-xs text-muted-foreground">Show places with offers</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={state.vouchers}
                      onChange={(e) => setState({...state, vouchers: e.target.checked})}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>

              <button
                onClick={handleNext}
                disabled={isPending}
                className="w-full mt-8 py-4 rounded-2xl bg-foreground text-white font-bold text-lg hover:bg-foreground/90 transition-all flex items-center justify-center gap-2 shadow-xl shadow-black/10 disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Reveal My Plan
                  </>
                )}
              </button>
            </motion.div>
          )}

          {/* STEP 5: RESULTS */}
          {step === 'RESULTS' && plans && (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="text-center">
                <h2 className="text-2xl font-bold font-display">Here are 3 options</h2>
                <p className="text-muted-foreground">Curated just for you.</p>
              </div>

              <div className="space-y-4">
                {plans.map((plan, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.2 }}
                    className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm relative overflow-hidden group hover:shadow-lg transition-shadow"
                  >
                    {plan.voucherAvailability && (
                      <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                        Voucher
                      </div>
                    )}
                    
                    <h3 className="text-xl font-bold text-foreground mb-1">{plan.recommendation}</h3>
                    <p className="text-muted-foreground text-sm mb-4 leading-relaxed">"{plan.reason}"</p>
                    
                    <div className="flex items-center gap-4 text-xs font-medium text-gray-500 border-t pt-4 border-gray-100">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-primary" />
                        {plan.mockTravelTime} away
                      </div>
                      <div className="flex-grow" />
                      <button className="text-primary hover:underline">View details</button>
                    </div>
                  </motion.div>
                ))}
              </div>

              <button 
                onClick={() => setStep('WHO')} 
                className="w-full py-3 text-muted-foreground text-sm font-medium hover:text-foreground transition-colors"
              >
                Start Over
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
