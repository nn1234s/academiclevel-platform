import React, { useEffect, useRef, useState } from 'react';

const ZQ_SUPPORT_CSS = `
#zq-support-widget {
  --zq-primary: #6257ed;
  --zq-text: #202033;
  --zq-muted: #77778b;
  --zq-surface: #ffffff;
  --zq-border: #ededf4;

  position: fixed;
  right: 22px;
  bottom: 24px;
  z-index: 99999;
  font-family: inherit;
}

#zq-support-trigger {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 21px;
  border: none;
  border-radius: 50px;
  color: white;
  background: linear-gradient(135deg,#7668ff,#5144dc);
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 28px rgba(98,87,237,.32);
  transition: transform .3s ease,box-shadow .3s ease;
}

#zq-support-trigger:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 35px rgba(98,87,237,.42);
}

.zq-support-icon {
  font-size: 19px;
}

.zq-support-pulse {
  position: absolute;
  top: 5px;
  right: 7px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #80f0bd;
  box-shadow: 0 0 0 4px rgba(128,240,189,.2);
}

#zq-support-panel {
  position: absolute;
  right: 0;
  bottom: 70px;
  width: min(350px,calc(100vw - 32px));
  background: var(--zq-surface);
  color: var(--zq-text);
  border: 1px solid var(--zq-border);
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 18px 65px rgba(25,25,55,.18);
  opacity: 0;
  visibility: hidden;
  transform: translateY(15px) scale(.96);
  transform-origin: bottom right;
  transition: opacity .25s ease,
              transform .3s cubic-bezier(.2,.8,.2,1),
              visibility .25s;
}

#zq-support-panel.zq-open {
  opacity: 1;
  visibility: visible;
  transform: translateY(0) scale(1);
}

.zq-support-header {
  padding: 23px;
  color: white;
  background: linear-gradient(135deg,#7062f6,#5145d5);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.zq-support-eyebrow {
  font-size: 9px;
  letter-spacing: 1.7px;
  opacity: .75;
  font-weight: 800;
  margin-bottom: 10px;
}

.zq-support-heading {
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -.5px;
}

.zq-support-subtitle {
  font-size: 12px;
  opacity: .8;
  margin-top: 5px;
}

#zq-support-close {
  color: white;
  background: rgba(255,255,255,.16);
  border: none;
  border-radius: 10px;
  width: 30px;
  height: 30px;
  font-size: 22px;
  cursor: pointer;
}

.zq-support-body {
  padding: 19px;
}

.zq-support-help {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px;
  background: rgba(98,87,237,.09);
  border: 1px solid rgba(98,87,237,.13);
  border-radius: 13px;
}

.zq-support-card-icon {
  background: #6257ed;
  color: white;
  width: 39px;
  height: 39px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  font-size: 22px;
  flex-shrink: 0;
}

.zq-support-help strong {
  display: block;
  font-size: 13px;
  font-weight: 750;
}

.zq-support-help small {
  display: block;
  font-size: 11px;
  color: var(--zq-muted);
  margin-top: 4px;
}

.zq-support-message {
  font-size: 12px;
  line-height: 1.7;
  color: var(--zq-muted);
  margin: 16px 3px;
}

.zq-support-visit {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  width: 100%;
  box-sizing: border-box;
  padding: 14px 18px;
  color: white;
  background: linear-gradient(135deg,#7668ff,#5144dc);
  border-radius: 12px;
  text-decoration: none;
  font-size: 13px;
  font-weight: 750;
  box-shadow: 0 5px 16px rgba(98,87,237,.22);
  transition: transform .25s ease,box-shadow .25s ease;
}

.zq-support-visit:hover {
  transform: translateY(-3px);
  box-shadow: 0 9px 22px rgba(98,87,237,.32);
}

.zq-support-visit span {
  font-size: 17px;
}

.zq-support-note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 15px;
  font-size: 10px;
  line-height: 1.6;
  color: var(--zq-muted);
}

.zq-support-footer {
  padding: 13px;
  text-align: center;
  border-top: 1px solid var(--zq-border);
  font-size: 10px;
  color: var(--zq-muted);
}

.zq-support-footer strong {
  color: var(--zq-primary);
}

@media(max-width:480px) {
  #zq-support-widget {
    right: 14px;
    bottom: 78px;
  }

  #zq-support-panel {
    width: min(350px,calc(100vw - 28px));
  }
}

@media(prefers-reduced-motion:reduce) {
  #zq-support-widget *,
  #zq-support-widget *::before,
  #zq-support-widget *::after {
    transition: none !important;
    animation: none !important;
  }
}
`;

export const ZingQuarkSupportWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleDocClick = (event: MouseEvent) => {
      if (widgetRef.current && !widgetRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('click', handleDocClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleDocClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <>
      <style>{ZQ_SUPPORT_CSS}</style>
      <div id="zq-support-widget" ref={widgetRef}>
        <button
          id="zq-support-trigger"
          type="button"
          aria-label="Open support"
          aria-expanded={open}
          onClick={() => setOpen(prev => !prev)}
        >
          <span className="zq-support-icon">✦</span>
          <span>Support</span>
          <span className="zq-support-pulse" />
        </button>

        <div
          id="zq-support-panel"
          className={open ? 'zq-open' : ''}
          aria-hidden={!open}
        >
          <div className="zq-support-header">
            <div>
              <div className="zq-support-eyebrow">ACADEMICLEVEL SUPPORT</div>
              <div className="zq-support-heading">How can we help?</div>
              <div className="zq-support-subtitle">
                We&apos;re here to help you out.
              </div>
            </div>
            <button
              id="zq-support-close"
              type="button"
              aria-label="Close support"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="zq-support-body">
            <div className="zq-support-help">
              <span className="zq-support-card-icon">✧</span>
              <span>
                <strong>AcademicLevel Help Center</strong>
                <small>Your one-stop destination for support</small>
              </span>
            </div>

            <p className="zq-support-message">
              Need assistance with AcademicLevel?
              Visit our official Help Center to find answers,
              contact our support team, and get help through
              email, phone or WhatsApp.
            </p>

            <a
              className="zq-support-visit"
              href="https://sites.google.com/view/suppportal/home?authuser=0"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Help Center
              <span>↗</span>
            </a>

            <div className="zq-support-note">
              <span>ⓘ</span>
              All support channels are available through our Help Center.
            </div>
          </div>

          <div className="zq-support-footer">
            Powered by <strong>ZingQuark</strong>
          </div>
        </div>
      </div>
    </>
  );
};
