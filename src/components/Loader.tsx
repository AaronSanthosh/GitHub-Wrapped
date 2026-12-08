import { useEffect, useState } from 'react';
import { THEMES, themeVars } from '../lib/themes';
import { Aura, Grain } from './Aura';

const STEPS = ['Counting your commits', 'Finding your top repos', 'Checking your streaks', 'Printing your receipt'];

export function Loader({ user }: { user: string }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setStep((s) => (s + 1) % STEPS.length), 1100);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="loader" style={themeVars(THEMES.night)} role="status" aria-live="polite">
      <Aura intense />
      <Grain />
      <div className="loader__inner">
        <div className="eq" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <p className="loader__title">Unwrapping @{user}</p>
        <p className="loader__step" key={step}>
          {STEPS[step]}
        </p>
      </div>
    </div>
  );
}
