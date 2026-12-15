import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { KwartaMark, RollingNumber, ThemeToggle } from '@/components/common';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

/**
 * Decorative statement on the brand panel: each entry is inked onto the ruling in turn,
 * and the balance above rolls to the new running total — the ledger keeping itself.
 */
const sampleLines = [
  { label: 'Salary', amount: 5500 },
  { label: 'Groceries', amount: -85.5 },
  { label: 'Electricity', amount: -150 },
  { label: 'Freelance', amount: 850 },
];
const CLOSING = 60300;
const OPENING = CLOSING - sampleLines.reduce((s, l) => s + l.amount, 0);
const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });

const LedgerDemo = () => {
  const [written, setWritten] = useState(0);

  useEffect(() => {
    const timers = sampleLines.map((_, i) => setTimeout(() => setWritten(i + 1), 900 + i * 900));
    return () => timers.forEach(clearTimeout);
  }, []);

  const balance = OPENING + sampleLines.slice(0, written).reduce((s, l) => s + l.amount, 0);

  return (
    <div className="relative max-w-md pl-10">
      <p className="eyebrow mb-6">{written === sampleLines.length ? 'Balance carried forward' : 'Running balance'}</p>
      <p className="font-display text-7xl leading-none tracking-[-0.02em] text-foreground">
        <RollingNumber value={money(balance)} delay={0} />
      </p>
      <ul className="mt-10 ledger-rules" aria-hidden="true">
        {sampleLines.map((line, i) => (
          <li
            key={line.label}
            className="flex items-baseline gap-3 h-8 pt-2 animate-ink"
            style={{ animationDelay: `${900 + i * 900 - 450}ms` }}
          >
            <span className="text-sm text-muted-foreground">{line.label}</span>
            <span className="flex-1 h-3 dotted-leader" />
            <span className={`figure text-sm ${line.amount > 0 ? 'text-income' : 'text-foreground'}`}>
              {line.amount > 0 ? '+' : '−'}
              {Math.abs(line.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(username, password);
      toast({ title: 'Welcome back', description: 'Your ledger is up to date.' });
      navigate('/');
    } catch (loginError) {
      setError((loginError as Error).message);
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background grid lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden border-r border-border bg-sidebar p-12">
        <div aria-hidden="true" className="absolute inset-0 ledger-margin" />
        <div aria-hidden="true" className="absolute -bottom-40 -left-24 w-[28rem] h-[28rem] rounded-full bg-primary/10 blur-3xl" />

        <KwartaMark className="relative" />

        <LedgerDemo />

        <p className="relative pl-10 font-display text-3xl leading-tight text-foreground max-w-sm">
          Your money, <em className="text-primary">in good order.</em>
        </p>
      </aside>

      {/* Form */}
      <main className="relative flex flex-col">
        <div className="flex items-center justify-between p-6">
          <KwartaMark size="sm" className="lg:invisible" />
          <ThemeToggle />
        </div>

        <div className="flex-1 grid place-items-center px-6 pb-16">
          <div className="w-full max-w-sm animate-fade-in-up">
            <p className="eyebrow">Sign in</p>
            <h1 className="page-title mt-3">Welcome back.</h1>
            <p className="text-sm text-muted-foreground mt-3">Open your ledger to see where every coin went.</p>

            <form onSubmit={handleSubmit} className="mt-10 space-y-5" noValidate>
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  autoComplete="username"
                  placeholder="your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-12 rounded-xl bg-card"
                  aria-invalid={!!error}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 rounded-xl bg-card"
                  aria-invalid={!!error}
                  aria-describedby={error ? 'login-error' : undefined}
                  required
                />
              </div>

              {error && (
                <p
                  id="login-error"
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-destructive/10 px-3.5 py-3 text-sm text-destructive ring-1 ring-inset ring-destructive/25 animate-fade-in"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  {error}
                </p>
              )}

              <Button
                type="submit"
                className="group w-full h-12 rounded-full text-[15px] gap-2 transition-transform duration-300 ease-out-expo active:scale-[0.98]"
                disabled={isLoading || !username || !password}
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Opening your ledger…
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
                  </>
                )}
              </Button>
            </form>

            <p className="mt-8 pt-6 border-t border-dashed border-border text-xs text-muted-foreground">
              Demo credentials: <span className="figure text-foreground">admin / admin</span>
            </p>
          </div>
        </div>

        <p className="pb-6 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Kwarta</p>
      </main>
    </div>
  );
};

export default Login;
