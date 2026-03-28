import { useState, useEffect } from 'react';
import { termsAPI } from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Spinner, ClipboardText } from '@phosphor-icons/react';
import { toast } from 'sonner';

export default function StudentTerms() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTerms();
  }, []);

  const fetchTerms = async () => {
    try {
      const response = await termsAPI.get();
      setData(response.data);
    } catch (error) {
      toast.error('Failed to load terms');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spinner className="animate-spin" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Terms & Conditions</h1>
        <p className="text-muted-foreground">Please read our terms and conditions carefully</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ClipboardText size={18} />
            Hostel Rules and Agreements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none whitespace-pre-wrap font-body text-sm leading-relaxed">
            {data?.content || 'No terms and conditions provided.'}
          </div>
          {data?.updated_at && (
            <p className="text-xs text-muted-foreground mt-8 pt-4 border-t">
              Last updated: {new Date(data.updated_at).toLocaleDateString()}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
