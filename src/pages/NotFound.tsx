import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { KwartaMark } from '@/components/common';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  return (
    <main className="relative min-h-screen grid place-items-center bg-background px-6 overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 ledger-rules opacity-70 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="relative text-center max-w-md animate-fade-in-up">
        <KwartaMark className="justify-center" />
        <p className="eyebrow mt-12">Entry not found</p>
        <h1 className="font-display text-[clamp(6rem,4rem+10vw,11rem)] leading-none tracking-[-0.03em] text-foreground mt-2">
          4<em className="text-primary">0</em>4
        </h1>
        <p className="text-muted-foreground mt-4">
          There’s no page at <span className="figure text-foreground">{location.pathname}</span> in this ledger.
        </p>
        <Link
          to="/"
          className="group mt-8 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-primary text-primary-foreground text-sm font-medium transition-transform duration-300 ease-out-expo active:scale-[0.97]"
        >
          <ArrowLeft className="w-4 h-4 transition-transform duration-300 ease-out-expo group-hover:-translate-x-0.5" />
          Back to overview
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
