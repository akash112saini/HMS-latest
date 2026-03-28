import { useState } from 'react';
import { Button } from './ui/button';
import { ClipboardText } from '@phosphor-icons/react';
import TermsPopup from './TermsPopup';

export default function TermsFloatingButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="fixed bottom-6 right-6 z-[100]">
        <Button
          onClick={() => setOpen(true)}
          className="rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 pr-5 pl-4 h-12 bg-primary text-primary-foreground group"
          data-testid="terms-floating-btn"
        >
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
            <ClipboardText size={20} weight="bold" />
          </div>
          <span className="font-semibold text-sm">Terms & Conditions</span>
        </Button>
      </div>

      <TermsPopup open={open} onOpenChange={setOpen} />
    </>
  );
}
