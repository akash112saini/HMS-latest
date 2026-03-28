import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { termsAPI } from '../lib/api';
import { Spinner } from '@phosphor-icons/react';

export default function TermsPopup({ open, onOpenChange }) {
  const [terms, setTerms] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchTerms();
    }
  }, [open]);

  const fetchTerms = async () => {
    setLoading(true);
    try {
      const response = await termsAPI.get();
      setTerms(response.data.content || 'No terms and conditions available.');
    } catch (error) {
      console.error('Failed to fetch terms:', error);
      setTerms('Failed to load terms and conditions. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-2xl font-bold">Terms & Conditions</DialogTitle>
          <DialogDescription>
            Please review the rules and regulations of Sai Residency Hostel.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden px-6 pb-6">
          <ScrollArea className="h-full pr-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Spinner className="animate-spin text-primary" size={32} />
              </div>
            ) : (
              <div className="prose prose-sm max-w-none dark:prose-invert">
                {terms.split('\n').map((line, i) => (
                  <p key={i} className="mb-4 text-muted-foreground leading-relaxed">
                    {line}
                  </p>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
