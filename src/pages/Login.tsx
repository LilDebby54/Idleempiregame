import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/context/SessionContext';

export default function Login() {
  const { session, loading } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && session) {
      navigate('/', { replace: true });
    }
  }, [session, loading, navigate]);

  if (loading) return null;

  return (
    <div className="login-root">
      {/* Animated background grid */}
      <div className="login-bg-grid" />

      {/* Floating orbs */}
      <div className="login-orb login-orb-1" />
      <div className="login-orb login-orb-2" />
      <div className="login-orb login-orb-3" />

      <div className="login-container">
        {/* Logo / Branding */}
        <div className="login-brand">
          <div className="login-logo">⚡</div>
          <h1 className="login-title">IDLE EMPIRE</h1>
          <p className="login-tagline">Industrial Tycoon</p>
        </div>

        {/* Auth card */}
        <div className="login-card">
          <div className="login-card-header">
            <h2 className="login-card-title">Enter Your Empire</h2>
            <p className="login-card-subtitle">Sign in to continue your industrial conquest</p>
          </div>

          <Auth
            supabaseClient={supabase}
            providers={[]}
            appearance={{
              theme: ThemeSupa,
              variables: {
                default: {
                  colors: {
                    brand: 'oklch(0.75 0.18 75)',
                    brandAccent: 'oklch(0.65 0.2 65)',
                    brandButtonText: 'oklch(0.12 0.02 260)',
                    defaultButtonBackground: 'oklch(0.18 0.02 260)',
                    defaultButtonBackgroundHover: 'oklch(0.22 0.03 260)',
                    defaultButtonBorder: 'oklch(0.28 0.04 260)',
                    defaultButtonText: 'oklch(0.88 0.02 260)',
                    dividerBackground: 'oklch(0.28 0.04 260)',
                    inputBackground: 'oklch(0.16 0.025 260)',
                    inputBorder: 'oklch(0.3 0.04 260)',
                    inputBorderHover: 'oklch(0.75 0.18 75)',
                    inputBorderFocus: 'oklch(0.75 0.18 75)',
                    inputText: 'oklch(0.92 0.01 260)',
                    inputLabelText: 'oklch(0.65 0.06 260)',
                    inputPlaceholder: 'oklch(0.42 0.04 260)',
                    messageText: 'oklch(0.65 0.06 260)',
                    messageTextDanger: 'oklch(0.65 0.22 25)',
                    anchorTextColor: 'oklch(0.75 0.18 75)',
                    anchorTextHoverColor: 'oklch(0.85 0.2 75)',
                  },
                  space: {
                    spaceSmall: '4px',
                    spaceMedium: '8px',
                    spaceLarge: '16px',
                    labelBottomMargin: '6px',
                    anchorBottomMargin: '4px',
                    emailInputSpacing: '4px',
                    socialAuthSpacing: '4px',
                    buttonPadding: '10px 18px',
                    inputPadding: '10px 14px',
                  },
                  fontSizes: {
                    baseBodySize: '14px',
                    baseInputSize: '14px',
                    baseLabelSize: '13px',
                    baseButtonSize: '14px',
                  },
                  borderWidths: {
                    buttonBorderWidth: '1px',
                    inputBorderWidth: '1px',
                  },
                  radii: {
                    borderRadiusButton: '8px',
                    buttonBorderRadius: '8px',
                    inputBorderRadius: '8px',
                  },
                },
              },
              style: {
                container: { gap: '16px' },
                label: { fontWeight: '500', letterSpacing: '0.01em' },
                button: { fontWeight: '600', letterSpacing: '0.02em', transition: 'all 0.2s ease' },
                input: { transition: 'all 0.2s ease' },
                anchor: { fontWeight: '500', transition: 'color 0.2s ease' },
              },
            }}
          />
        </div>

        {/* Features strip */}
        <div className="login-features">
          <div className="login-feature">
            <span>🏭</span>
            <span>8 Production Buildings</span>
          </div>
          <div className="login-feature">
            <span>✨</span>
            <span>Prestige System</span>
          </div>
          <div className="login-feature">
            <span>⚡</span>
            <span>Real-time Production</span>
          </div>
          <div className="login-feature">
            <span>💎</span>
            <span>Premium Shop</span>
          </div>
        </div>
      </div>
    </div>
  );
}
