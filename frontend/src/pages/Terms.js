import { useState, useEffect } from 'react';
import { termsAPI } from '../lib/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { ClipboardText, FloppyDisk, Spinner } from '@phosphor-icons/react';

export default function Terms() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTerms();
  }, []);

  const fetchTerms = async () => {
    try {
      const response = await termsAPI.get();
      setContent(response.data.content);
    } catch (error) {
      toast.error('Failed to load terms');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSubmitting(true);
    try {
      await termsAPI.update({ content });
      toast.success('Terms updated successfully');
    } catch (error) {
      toast.error('Failed to update terms');
    } finally {
      setSubmitting(false);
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
        <p className="text-muted-foreground">Manage the content shown to students</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ClipboardText size={18} />
            Edit Terms and Conditions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            className="w-full min-h-[400px] p-4 rounded-md border border-input bg-transparent focus:outline-none focus:ring-2 focus:ring-primary font-body text-sm"
            placeholder="Enter terms and conditions content here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={submitting}>
              {submitting ? (
                <Spinner className="animate-spin mr-2" size={18} />
              ) : (
                <FloppyDisk size={18} className="mr-2" />
              )}
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
