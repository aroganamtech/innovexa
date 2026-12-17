/**
 * Calm, refined Liquid Glass shell for DATA BANK Auth screens.
 * Subtle static frosted glass with a soft ambient gradient backdrop (no busy/distracting motion).
 */
export default function LiquidAuthShell({ children }) {
  return (
    <div className="erp-auth">
      <div className="erp-auth__bg" aria-hidden="true">
        <span className="erp-blob erp-blob--1" />
        <span className="erp-blob erp-blob--2" />
      </div>

      <div className="erp-auth__card">
        {children}
      </div>
    </div>
  );
}
