import type { ReactElement } from 'react';

import LoginBanner from '@/assets/login_banner.webp';
import SoniclineLogo from '@/assets/Sonicline-dark.png';
import SoniclineLightLogo from '@/assets/Sonicline-light.png';

import type { LoginPageProps } from './LoginPage.type';

/**
 * Render visual presentation panel on the right side
 * @returns {ReactElement} visual panel node
 */
const _renderVisualPanel = (): ReactElement => (
  <div className="hidden lg:flex lg:w-1/2 h-full relative bg-background-page flex-col justify-center items-center overflow-hidden border-l border-border-default">
    <img
      src={LoginBanner}
      alt="Login Banner"
      className="h-full w-full object-cover"
    />
  </div>
);

/**
 * Render Login Page Component
 * @param {LoginPageProps} props - component props
 * @returns {ReactElement} component node
 */
export const LoginPageComponent = (props: LoginPageProps): ReactElement => {
  const {
    identifier,
    password,
    isPasswordVisible,
    isRemembered,
    isSubmitting,
    errorMessage,
    onIdentifierChange,
    onPasswordChange,
    onTogglePasswordVisibility,
    onRememberedChange,
    onSubmit,
  } = props;

  return (
    <div className="login-page-viewport w-full flex items-center justify-center bg-background-page p-0 font-sans overflow-hidden">
      <div className="relative w-full h-full bg-background-surface shadow-medium flex flex-col lg:flex-row overflow-hidden z-10">
        <div className="w-full lg:w-1/2 h-full flex flex-col justify-between px-5 pt-4 pb-6 sm:px-10 sm:py-10 lg:p-12 xl:p-16 bg-background-surface overflow-y-auto">
          <div className="flex items-center justify-between lg:justify-start w-full">
            <img
              src={SoniclineLogo}
              alt="Sonicline Logo"
              className="h-12 w-auto object-contain sm:h-14 lg:h-16 dark:hidden"
            />
            <img
              src={SoniclineLightLogo}
              alt="Sonicline Logo"
              className="hidden h-12 w-auto object-contain sm:h-14 lg:h-16 dark:block"
            />
          </div>

          {/* Form Content */}
          <div className="w-full max-w-md mx-auto py-1 sm:py-6 lg:m-auto lg:py-8">
            <div className="mb-5 sm:mb-8 text-center lg:text-left">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-primary mb-3">
                Welcome back
              </h1>
              <p className="text-base sm:text-lg text-text-secondary">
                Sign in to manage your rental business.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-6 sm:space-y-8">
              <div className="w-full">
                <label
                  htmlFor="identifier"
                  className="block text-base font-semibold text-text-primary mb-3 text-left"
                >
                  Username
                </label>
                <input
                  id="identifier"
                  type="text"
                  required
                  value={identifier}
                  onChange={onIdentifierChange}
                  placeholder="name@sonicline.co.id"
                  className="w-full h-14 px-5 rounded-xl border border-border-strong bg-background-surface text-lg text-text-primary placeholder:text-text-disabled focus:border-action-primary focus:outline-none focus:ring-2 focus:ring-action-primary/25 transition-all"
                />
              </div>

              <div className="w-full">
                <label
                  htmlFor="password"
                  className="block text-base font-semibold text-text-primary mb-3 text-left"
                >
                  Password
                </label>
                <div className="relative w-full">
                  <input
                    id="password"
                    type={isPasswordVisible ? "text" : "password"}
                    required
                    value={password}
                    onChange={onPasswordChange}
                    placeholder="••••••••"
                    className="login-password-input w-full h-14 px-5 pr-14 rounded-xl border border-border-strong bg-background-surface text-lg text-text-primary placeholder:text-text-disabled focus:border-action-primary focus:outline-none focus:ring-2 focus:ring-action-primary/25 transition-all"
                  />
                  <button
                    type="button"
                    onClick={onTogglePasswordVisibility}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary focus:outline-none p-2 cursor-pointer"
                    aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                  >
                    {isPasswordVisible ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" x2="23" y1="1" y2="23"/></svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 w-full hidden">
                <label className="flex items-center gap-2.5 cursor-pointer text-sm font-medium text-text-secondary select-none">
                  <input
                    type="checkbox"
                    checked={isRemembered}
                    onChange={onRememberedChange}
                    className="h-4 w-4 rounded border-border-strong text-action-primary focus:ring-action-primary/30 cursor-pointer"
                  />
                  <span>Ingat saya</span>
                </label>
                <a
                  href="#"
                  className="text-sm font-semibold text-action-primary hover:text-action-primary-hover transition-colors"
                >
                  Lupa kata sandi?
                </a>
              </div>

              {errorMessage && <p role="alert" className="text-sm text-red-600">{errorMessage}</p>}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 rounded-xl bg-action-primary hover:bg-action-primary-hover active:bg-action-primary-pressed text-white text-base font-semibold shadow-md transition-all flex items-center justify-center mt-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Memproses…" : "Masuk"}
              </button>
            </form>
          </div>

          {/* Footer bottom */}
          <div className="mt-8 pb-[env(safe-area-inset-bottom)] text-center text-[11px] leading-4 text-text-tertiary lg:mt-4 lg:text-left">
            © 2026 PT Sonicline Multimedia. Hak cipta dilindungi.
          </div>
        </div>

        {/* Right Side: 2D Rental Visual Presentation */}
        {_renderVisualPanel()}

      </div>
    </div>
  );
};
