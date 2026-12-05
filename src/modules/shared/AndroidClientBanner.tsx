import React, { useEffect, useState } from 'react';
import { Smartphone, LogIn, Sparkles, Wifi, Download } from 'lucide-react';

export const ANDROID_APP_DOWNLOAD_URL = ''; // Link to be added when Android APK / Play Store URL is ready

export function isAndroidClient(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const w = window as unknown as {
    Android?: unknown;
    ReactNativeWebView?: unknown;
    webkit?: { messageHandlers?: Record<string, unknown> };
  };
  const uaDataPlatform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform || '';
  const platform = navigator.platform || '';
  const ua = navigator.userAgent || '';

  if (w.Android !== undefined || w.ReactNativeWebView !== undefined) return true;
  if (/android|academiclevel-android/i.test(uaDataPlatform) || /android|academiclevel-android/i.test(ua) || /android/i.test(platform)) {
    return true;
  }

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('app') === 'android' || params.get('android') === '1') {
      sessionStorage.setItem('al_android_client', '1');
      return true;
    }
    if (sessionStorage.getItem('al_android_client') === '1') return true;
  } catch {}

  return false;
}

interface AndroidClientBannerProps {
  onSignIn: () => void;
  onTryFree: () => void;
  compact?: boolean;
}

export const AndroidClientBanner: React.FC<AndroidClientBannerProps> = ({
  onSignIn,
  onTryFree,
  compact = false
}) => {
  const [wifiAccount, setWifiAccount] = useState<{
    maskedEmail: string;
    planTier: string;
    fullName?: string;
  } | null>(null);

  useEffect(() => {
    if (!isAndroidClient()) return;
    let cancelled = false;
    fetch('/api/auth/wifi-account')
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!cancelled && data?.found && data?.account) {
          setWifiAccount(data.account);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!isAndroidClient()) return null;

  return (
    <div
      className={`bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white border border-emerald-400/40 rounded-3xl shadow-lg text-left ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-400 text-emerald-950 text-[11px] font-black uppercase tracking-wider shadow-xs">
              <Smartphone className="w-3.5 h-3.5" />
              <span>ANDROID CLIENT • BUY IN /SPECIAL49 FIRST</span>
            </span>
            <span className="text-[11px] font-semibold text-emerald-200">
              In-App Sign In &amp; Free Trial Only
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
            Using Android? First go to <strong>academiclevel.in/special49</strong> from our ad to pay &amp; create your account. Your subscription is automatically saved to your <strong>current Wi-Fi &amp; cloud (Turso)</strong> — then just <strong>Sign In</strong> here or download the AcademicLevel Android app!
          </p>

          {wifiAccount && (
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-xs text-emerald-200 font-semibold">
              <Wifi className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>
                Active <strong>{wifiAccount.planTier}</strong> account found on this Wi-Fi ({wifiAccount.maskedEmail}) — tap Sign In!
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] font-bold text-emerald-200">
            <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
              <Download className="w-3.5 h-3.5 text-amber-300" />
              <span>Android App Download (Link Coming Soon)</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full md:w-auto">
          <button
            type="button"
            onClick={onSignIn}
            className="flex-1 md:flex-initial px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-xs sm:text-sm inline-flex items-center justify-center space-x-2 shadow-md transition-all cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>In-App Sign In</span>
          </button>
          <button
            type="button"
            onClick={onTryFree}
            className="flex-1 md:flex-initial px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold inline-flex items-center justify-center space-x-1.5 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Try for Free</span>
          </button>
        </div>
      </div>
    </div>
  );
};
