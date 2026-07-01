/**
 * Minimal auth chrome — no shop header/footer/tab bar. The brand split lives in
 * AuthForm/AuthBrandPanel, which now renders a 42vh branded hero on mobile (with
 * the wordmark linking home), so no separate mobile bar is needed here.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen">{children}</div>;
}
