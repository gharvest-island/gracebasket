import React, { useState, useEffect } from 'react';
import {
  Lock,
  Unlock,
  ShieldCheck,
  TrendingUp,
  ShoppingBasket,
  Target,
  HandCoins,
  Plus,
  Minus,
  Save,
  RotateCcw,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  Info,
} from 'lucide-react';
import { useCampaign, updateCampaign } from '../hooks/useCampaign';
import { CampaignData } from '../types';

// Admin credentials
const ADMIN_USERNAME = 'ghiadmin';
const ADMIN_PASSWORD = 'GHIadmin.0987';
const AUTH_STORAGE_KEY = 'gb_admin_auth_session';

const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
});

interface AdminTrackerViewProps {
  onBackToHome: () => void;
}

export const AdminTrackerView: React.FC<AdminTrackerViewProps> = ({ onBackToHome }) => {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY) || sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Valid for 24 hours
        if (parsed.authenticated && parsed.username === ADMIN_USERNAME && Date.now() - parsed.timestamp < 86400000) {
          return true;
        }
      }
    } catch {
      // ignore
    }
    return false;
  });

  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loginError, setLoginError] = useState('');

  // Live data from Firebase hook
  const { data: cloudData, loading: cloudLoading } = useCampaign();

  // Local draft values for editing
  const [draft, setDraft] = useState<CampaignData>(cloudData);
  const [hasInitializedDraft, setHasInitializedDraft] = useState(false);

  // Custom increment amount
  const [customAmount, setCustomAmount] = useState<string>('');

  // Status feedback
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null);

  // Sync draft from cloud when cloud data first arrives
  useEffect(() => {
    if (!cloudLoading && !hasInitializedDraft) {
      setDraft(cloudData);
      setHasInitializedDraft(true);
    }
  }, [cloudData, cloudLoading, hasInitializedDraft]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const cleanUser = usernameInput.trim().toLowerCase();
    if (cleanUser === ADMIN_USERNAME.toLowerCase() && passwordInput === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      const sessionData = JSON.stringify({
        authenticated: true,
        username: ADMIN_USERNAME,
        timestamp: Date.now(),
      });
      if (rememberMe) {
        localStorage.setItem(AUTH_STORAGE_KEY, sessionData);
      } else {
        sessionStorage.setItem(AUTH_STORAGE_KEY, sessionData);
      }
    } else {
      setLoginError('Invalid credentials. Check your username and password.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setIsAuthenticated(false);
    setPasswordInput('');
    setLoginError('');
  };

  // Quick increment handler
  const handleQuickAdd = (amount: number) => {
    setDraft((prev) => ({
      ...prev,
      amountContributed: Math.max(0, prev.amountContributed + amount),
    }));
    setSaveSuccessMessage(null);
  };

  const handleCustomAdd = () => {
    const val = Number(customAmount);
    if (!Number.isFinite(val) || val <= 0) return;
    handleQuickAdd(val);
    setCustomAmount('');
  };

  const handleCustomSubtract = () => {
    const val = Number(customAmount);
    if (!Number.isFinite(val) || val <= 0) return;
    handleQuickAdd(-val);
    setCustomAmount('');
  };

  // Target preset setter
  const handleSetTargetPreset = (target: number) => {
    setDraft((prev) => ({
      ...prev,
      fundraisingTarget: target,
    }));
    setSaveSuccessMessage(null);
  };

  // Discard draft edits and reload cloud values
  const handleResetDraft = () => {
    setDraft(cloudData);
    setSaveSuccessMessage(null);
    setSaveErrorMessage(null);
  };

  // Save to live tracker (persists locally, to server, and attempts Firebase Cloud)
  const handleSaveToCloud = async () => {
    setIsSaving(true);
    setSaveSuccessMessage(null);
    setSaveErrorMessage(null);

    try {
      const result = await updateCampaign(draft);
      if (result.savedToCloud) {
        setSaveSuccessMessage('Successfully published to live tracker and Firebase Cloud! Real-time visitors will see the update immediately.');
      } else {
        setSaveSuccessMessage('Live tracker updated successfully! The new numbers are now active on the website.');
        setSaveErrorMessage(
          'Notice: Remote Firebase Cloud write was blocked by Firestore security rules on project "gharestisland-cb5c0". The update is active on this site, but to enable cross-device cloud sync via Firebase, update your Firestore rules in the Firebase Console (see guide below).'
        );
      }
      setTimeout(() => setSaveSuccessMessage(null), 8000);
    } catch (err: unknown) {
      console.error('Failed to update campaign:', err);
      const errObj = err as { message?: string };
      setSaveErrorMessage(`Failed to save: ${errObj?.message || 'Unknown error'}.`);
    } finally {
      setIsSaving(false);
    }
  };

  // Calculations for display
  const basketsAchieved = Math.floor(draft.amountContributed / (draft.costPerBasket || 30000));
  const basketTarget = Math.floor(draft.fundraisingTarget / (draft.costPerBasket || 30000));
  const rawPercent = draft.fundraisingTarget > 0 ? (draft.amountContributed / draft.fundraisingTarget) * 100 : 0;
  const percent = Math.min(100, Math.max(0, rawPercent));
  const remainingAmount = Math.max(0, draft.fundraisingTarget - draft.amountContributed);
  const remainingBaskets = Math.max(0, basketTarget - basketsAchieved);

  // Unsaved changes check
  const hasUnsavedChanges =
    draft.amountContributed !== cloudData.amountContributed ||
    draft.fundraisingTarget !== cloudData.fundraisingTarget ||
    draft.costPerBasket !== cloudData.costPerBasket;

  // Render Login Gate if unauthenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0B192C] text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans">
        {/* Ambient glow */}
        <div className="pointer-events-none absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#D4AF37]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[#D4AF37]/10 blur-3xl" />

        <div className="w-full max-w-md relative z-10">
          <div className="text-center mb-8">
            <button
              onClick={onBackToHome}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] mb-6 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Public Website</span>
            </button>

            <div className="w-16 h-16 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/40 flex items-center justify-center mx-auto mb-4 shadow-xl">
              <Lock className="w-8 h-8 text-[#D4AF37]" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Admin Portal
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Grace Basket 2026 Live Campaign Tracker
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
            {loginError && (
              <div className="mb-5 bg-red-500/10 border border-red-500/30 text-red-200 text-xs rounded-xl p-3 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Admin Username
                </label>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="ghiadmin"
                  required
                  autoFocus
                  className="w-full bg-white/10 border border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter password"
                    required
                    className="w-full bg-white/10 border border-white/15 rounded-xl px-4 py-3 pr-10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded bg-white/10 border-white/20 text-[#D4AF37] focus:ring-[#D4AF37] cursor-pointer"
                  />
                  <span>Stay logged in</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full mt-4 bg-[#D4AF37] hover:bg-[#c49f2b] text-[#0B192C] font-black py-3.5 px-4 rounded-xl text-sm transition-all shadow-lg active:scale-98 cursor-pointer flex items-center justify-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                <span>Sign In to Dashboard</span>
              </button>
            </form>
          </div>

          <div className="mt-8 text-center text-xs text-slate-500">
            <span>Protected Endpoint · Authorized GHC Island Personnel Only</span>
          </div>
        </div>
      </div>
    );
  }

  // Render Authenticated Dashboard
  return (
    <div className="min-h-screen bg-[#0B192C] text-white font-sans antialiased pb-20 selection:bg-[#D4AF37] selection:text-[#0B192C]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-[#0B192C]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#D4AF37] flex items-center justify-center text-[#0B192C] shadow-md font-black">
              <TrendingUp className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-white text-base sm:text-lg tracking-tight">
                  Grace Basket 2026
                </span>
                <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-[#D4AF37] text-[#0B192C]">
                  Live Tracker Admin
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Connected to Firebase Firestore</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onBackToHome}
              className="bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Public Website</span>
              <span className="sm:hidden">Site</span>
            </button>

            <button
              onClick={handleLogout}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl transition-all cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-8 space-y-8">
        {/* Notification Toasts */}
        {saveSuccessMessage && (
          <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 rounded-2xl p-4 flex items-center gap-3 shadow-xl animate-in fade-in duration-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-xs sm:text-sm font-medium">{saveSuccessMessage}</span>
          </div>
        )}

        {saveErrorMessage && (
          <div className="bg-amber-500/15 border border-amber-500/40 text-amber-200 rounded-2xl p-4 flex items-start gap-3 shadow-xl animate-in fade-in duration-200">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm font-medium leading-relaxed">
              <span>{saveErrorMessage}</span>
            </div>
          </div>
        )}

        {/* Unsaved changes floating warning */}
        {hasUnsavedChanges && (
          <div className="bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span>You have unsaved changes in your draft!</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetDraft}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/15 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
              >
                Reset to Cloud Values
              </button>
              <button
                onClick={handleSaveToCloud}
                disabled={isSaving}
                className="px-4 py-1.5 bg-[#D4AF37] hover:bg-[#c49f2b] text-[#0B192C] rounded-lg text-xs font-black transition-all shadow-md cursor-pointer flex items-center gap-1.5"
              >
                {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Publish Now</span>
              </button>
            </div>
          </div>
        )}

        {/* Section 1: Live Campaign Headline Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
              <span>Amount Raised</span>
              <HandCoins className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <span className="text-2xl sm:text-3xl font-black text-[#D4AF37] tracking-tight">
              {naira.format(draft.amountContributed)}
            </span>
            <span className="text-[11px] text-slate-400 mt-2">
              {percent.toFixed(1)}% of total target
            </span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
              <span>Baskets Achieved</span>
              <ShoppingBasket className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {basketsAchieved}
            </span>
            <span className="text-[11px] text-slate-400 mt-2">
              Families fed this Christmas
            </span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
              <span>Total Target</span>
              <Target className="w-4 h-4 text-blue-400" />
            </div>
            <span className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {naira.format(draft.fundraisingTarget)}
            </span>
            <span className="text-[11px] text-slate-400 mt-2">
              Goal: {basketTarget} total baskets
            </span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
              <span>Remaining to Goal</span>
              <TrendingUp className="w-4 h-4 text-amber-400" />
            </div>
            <span className="text-2xl sm:text-3xl font-black text-amber-300 tracking-tight">
              {naira.format(remainingAmount)}
            </span>
            <span className="text-[11px] text-slate-400 mt-2">
              {remainingBaskets} baskets still needed
            </span>
          </div>
        </section>

        {/* Section 2: Quick-Add Buttons (How the billing & baskets work) */}
        <section className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] text-xs font-bold mb-2">
                <Plus className="w-3.5 h-3.5" />
                <span>Quick Contribution Shortcuts</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Increment Raised Total by Basket Packages
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Click any package button to immediately add that amount to the raised total.
              </p>
            </div>
          </div>

          {/* Quick-add buttons grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
            <button
              onClick={() => handleQuickAdd(30000)}
              className="bg-white/5 hover:bg-[#D4AF37] text-white hover:text-[#0B192C] border border-white/10 hover:border-[#D4AF37] p-4 rounded-2xl flex flex-col items-center text-center transition-all duration-200 cursor-pointer group shadow-sm active:scale-95"
            >
              <span className="text-xs font-bold text-slate-400 group-hover:text-[#0B192C]/80 mb-1">
                +1 Basket
              </span>
              <span className="text-lg font-black text-[#D4AF37] group-hover:text-[#0B192C]">
                +₦30,000
              </span>
              <span className="text-[10px] text-slate-400 group-hover:text-[#0B192C]/70 mt-1">
                Feed 1 Family
              </span>
            </button>

            <button
              onClick={() => handleQuickAdd(60000)}
              className="bg-white/5 hover:bg-[#D4AF37] text-white hover:text-[#0B192C] border border-white/10 hover:border-[#D4AF37] p-4 rounded-2xl flex flex-col items-center text-center transition-all duration-200 cursor-pointer group shadow-sm active:scale-95"
            >
              <span className="text-xs font-bold text-slate-400 group-hover:text-[#0B192C]/80 mb-1">
                +2 Baskets
              </span>
              <span className="text-lg font-black text-[#D4AF37] group-hover:text-[#0B192C]">
                +₦60,000
              </span>
              <span className="text-[10px] text-slate-400 group-hover:text-[#0B192C]/70 mt-1">
                Feed 2 Families
              </span>
            </button>

            <button
              onClick={() => handleQuickAdd(150000)}
              className="bg-white/5 hover:bg-[#D4AF37] text-white hover:text-[#0B192C] border border-white/10 hover:border-[#D4AF37] p-4 rounded-2xl flex flex-col items-center text-center transition-all duration-200 cursor-pointer group shadow-sm active:scale-95"
            >
              <span className="text-xs font-bold text-slate-400 group-hover:text-[#0B192C]/80 mb-1">
                +5 Baskets
              </span>
              <span className="text-lg font-black text-[#D4AF37] group-hover:text-[#0B192C]">
                +₦150,000
              </span>
              <span className="text-[10px] text-slate-400 group-hover:text-[#0B192C]/70 mt-1">
                Feed 5 Families
              </span>
            </button>

            <button
              onClick={() => handleQuickAdd(300000)}
              className="bg-white/5 hover:bg-[#D4AF37] text-white hover:text-[#0B192C] border border-white/10 hover:border-[#D4AF37] p-4 rounded-2xl flex flex-col items-center text-center transition-all duration-200 cursor-pointer group shadow-sm active:scale-95"
            >
              <span className="text-xs font-bold text-slate-400 group-hover:text-[#0B192C]/80 mb-1">
                +10 Baskets
              </span>
              <span className="text-lg font-black text-[#D4AF37] group-hover:text-[#0B192C]">
                +₦300,000
              </span>
              <span className="text-[10px] text-slate-400 group-hover:text-[#0B192C]/70 mt-1">
                Feed 10 Families
              </span>
            </button>

            <button
              onClick={() => handleQuickAdd(600000)}
              className="col-span-2 sm:col-span-1 bg-white/5 hover:bg-[#D4AF37] text-white hover:text-[#0B192C] border border-white/10 hover:border-[#D4AF37] p-4 rounded-2xl flex flex-col items-center text-center transition-all duration-200 cursor-pointer group shadow-sm active:scale-95"
            >
              <span className="text-xs font-bold text-slate-400 group-hover:text-[#0B192C]/80 mb-1">
                +20 Baskets
              </span>
              <span className="text-lg font-black text-[#D4AF37] group-hover:text-[#0B192C]">
                +₦600,000
              </span>
              <span className="text-[10px] text-slate-400 group-hover:text-[#0B192C]/70 mt-1">
                Community Partner
              </span>
            </button>
          </div>

          {/* Custom incremental amount entry */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <span className="text-xs font-bold text-slate-300 shrink-0">
              Custom Amount Adjustment:
            </span>
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                ₦
              </span>
              <input
                type="number"
                min="0"
                step="1000"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="Enter amount (e.g. 50000)"
                className="w-full bg-white/10 border border-white/15 rounded-xl pl-8 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCustomAdd}
                className="flex-1 sm:flex-none px-4 py-2 bg-[#D4AF37] hover:bg-[#c49f2b] text-[#0B192C] text-xs font-black rounded-xl inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
              <button
                type="button"
                onClick={handleCustomSubtract}
                className="flex-1 sm:flex-none px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
              >
                <Minus className="w-3.5 h-3.5" />
                <span>Subtract</span>
              </button>
            </div>
          </div>
        </section>

        {/* Section 3: Direct Manual Field Editing & Presets */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl">
            <h2 className="text-xl font-black text-white tracking-tight mb-2">
              Manual Field Editing
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mb-6">
              Directly fine-tune any campaign variable. Changes will reflect in real time once saved.
            </p>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Total Amount Contributed (₦)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">
                    ₦
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={draft.amountContributed}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        amountContributed: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full bg-white/10 border border-white/15 rounded-xl pl-8 pr-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Formatted: {naira.format(draft.amountContributed)}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Total Fundraising Target (₦)
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSetTargetPreset(3000000)}
                      className="text-[10px] bg-white/10 hover:bg-[#D4AF37] hover:text-[#0B192C] px-2 py-0.5 rounded font-bold transition-colors cursor-pointer"
                    >
                      3M (100)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetTargetPreset(6000000)}
                      className="text-[10px] bg-white/10 hover:bg-[#D4AF37] hover:text-[#0B192C] px-2 py-0.5 rounded font-bold transition-colors cursor-pointer"
                    >
                      6M (200)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetTargetPreset(15000000)}
                      className="text-[10px] bg-white/10 hover:bg-[#D4AF37] hover:text-[#0B192C] px-2 py-0.5 rounded font-bold transition-colors cursor-pointer"
                    >
                      15M (500)
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">
                    ₦
                  </span>
                  <input
                    type="number"
                    min="1000"
                    step="10000"
                    value={draft.fundraisingTarget}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        fundraisingTarget: Math.max(1000, Number(e.target.value) || 1000),
                      })
                    }
                    className="w-full bg-white/10 border border-white/15 rounded-xl pl-8 pr-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Formatted: {naira.format(draft.fundraisingTarget)} · Yields {basketTarget} total baskets
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Cost Per Basket / Hamper (₦)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">
                    ₦
                  </span>
                  <input
                    type="number"
                    min="1000"
                    step="1000"
                    value={draft.costPerBasket}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        costPerBasket: Math.max(1000, Number(e.target.value) || 30000),
                      })
                    }
                    className="w-full bg-white/10 border border-white/15 rounded-xl pl-8 pr-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Default standard Grace Basket unit price: ₦30,000
                </span>
              </div>
            </div>
          </div>

          {/* Quick Guide / Security rules note */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#D4AF37] mb-3">
                <Info className="w-4 h-4" />
                <span>Admin Operations Guide</span>
              </div>
              <h3 className="text-base font-bold text-white mb-2">
                Real-Time Firestore Updates
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                When you click <strong>Save & Publish</strong>, the Firestore document at <code>/campaign/graceBasket2026</code> is updated. All open client browsers automatically animate to the new numbers via active real-time snapshot listeners.
              </p>
              <div className="bg-black/40 rounded-xl p-3 border border-white/10 text-[11px] font-mono text-slate-300 space-y-1">
                <p className="text-[#D4AF37] font-bold">Firestore Rule Note:</p>
                <p>If writes are blocked, set Firebase rules in console:</p>
                <p className="text-slate-400">
                  allow read, write: if true;
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 mt-6">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                <span>Session active for: {ADMIN_USERNAME}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Live Visual Progress Preview */}
        <section className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#D4AF37]" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Live Public Progress Bar Preview
              </h3>
            </div>
            <span className="text-xs text-[#D4AF37] font-bold">
              {percent.toFixed(1)}% Completed
            </span>
          </div>

          {/* Miniature progress bar preview */}
          <div className="bg-[#0B192C] border border-[#D4AF37]/30 rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-400">
                Raised: <strong className="text-white">{naira.format(draft.amountContributed)}</strong>
              </span>
              <span className="text-slate-400">
                Target: <strong className="text-white">{naira.format(draft.fundraisingTarget)}</strong>
              </span>
            </div>

            <div className="h-4 rounded-full bg-white/10 border border-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#b8962e] via-[#D4AF37] to-[#f0d978] transition-all duration-300 shadow-[0_0_12px_rgba(212,175,55,0.5)]"
                style={{ width: `${percent}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
              <span>{basketsAchieved} of {basketTarget} baskets achieved</span>
              <span>{remainingBaskets} baskets to go</span>
            </div>
          </div>
        </section>

        {/* Action Save Bar */}
        <div className="sticky bottom-4 z-30 bg-[#0B192C]/95 backdrop-blur-md border border-[#D4AF37]/50 rounded-2xl p-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-300 text-center sm:text-left">
            <span>Current Draft Status: </span>
            {hasUnsavedChanges ? (
              <strong className="text-[#D4AF37]">Unsaved changes ready to publish</strong>
            ) : (
              <strong className="text-emerald-400">Synchronized with Cloud</strong>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleResetDraft}
              disabled={!hasUnsavedChanges || isSaving}
              className="flex-1 sm:flex-none px-4 py-3 bg-white/10 hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleSaveToCloud}
              disabled={isSaving}
              className="flex-1 sm:flex-none px-6 py-3 bg-[#D4AF37] hover:bg-[#c49f2b] disabled:opacity-60 text-[#0B192C] text-xs sm:text-sm font-black rounded-xl transition-all shadow-xl active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save & Publish Live</span>
                </>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
