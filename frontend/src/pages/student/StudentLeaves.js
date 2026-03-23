import { useState, useEffect } from 'react';
import { studentDashboardAPI } from '../../lib/api';
import { formatDate } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import { ScrollArea } from '../../components/ui/scroll-area';
import { toast } from 'sonner';
import { 
  Plus, 
  ClipboardText, 
  Check, 
  X, 
  Clock, 
  Spinner,
  Calendar,
  MapPin,
  Info
} from '@phosphor-icons/react';

export default function StudentLeaves() {
  const { user } = useAuth();
  const [leavesData, setLeavesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    reason: '',
    leave_type: 'casual',
    destination_address: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const response = await studentDashboardAPI.getLeaves();
      setLeavesData(response.data);
    } catch (error) {
      toast.error('Failed to load leaves');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.start_date || !formData.end_date || !formData.reason) {
      toast.error('Please fill all required fields');
      return;
    }

    if (new Date(formData.end_date) < new Date(formData.start_date)) {
      toast.error('End date cannot be before start date');
      return;
    }

    setSubmitting(true);
    try {
      await studentDashboardAPI.createLeave({
        ...formData,
        student_id: user?.student_id || ''
      });
      toast.success('Leave application submitted successfully');
      setShowApplyModal(false);
      resetForm();
      fetchLeaves();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit leave');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      start_date: '',
      end_date: '',
      reason: '',
      leave_type: 'casual',
      destination_address: ''
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <Badge className="badge-warning"><Clock size={14} className="mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge className="badge-success"><Check size={14} className="mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge className="badge-danger"><X size={14} className="mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const calculateDays = (start, end) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spinner className="animate-spin" size={32} />
      </div>
    );
  }

  const { leaves, stats } = leavesData || { leaves: [], stats: {} };

  return (
    <div className="space-y-6" data-testid="student-leaves-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Leave Applications</h1>
          <p className="text-muted-foreground">Apply and track your leave requests</p>
        </div>
        <Button 
          onClick={() => setShowApplyModal(true)}
          className="rounded-full"
          data-testid="apply-leave-btn"
        >
          <Plus size={18} className="mr-2" />
          Apply for Leave
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="stat-card">
          <CardContent className="p-4 text-center">
            <p className="label-overline">Total</p>
            <p className="text-2xl font-bold mt-1">{stats?.total || 0}</p>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-4 text-center">
            <p className="label-overline text-amber-700">Pending</p>
            <p className="text-2xl font-bold text-amber-700 mt-1">{stats?.pending || 0}</p>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-4 text-center">
            <p className="label-overline text-green-700">Approved</p>
            <p className="text-2xl font-bold text-green-700 mt-1">{stats?.approved || 0}</p>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-4 text-center">
            <p className="label-overline text-red-700">Rejected</p>
            <p className="text-2xl font-bold text-red-700 mt-1">{stats?.rejected || 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* Leave History */}
      <Card className="table-container" data-testid="leaves-table">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ClipboardText size={20} />
            Leave History
          </CardTitle>
        </CardHeader>
        <ScrollArea className="max-h-[500px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Applied On</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaves?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No leave applications found
                  </TableCell>
                </TableRow>
              ) : (
                leaves?.map((leave) => (
                  <TableRow key={leave.id} data-testid={`leave-row-${leave.id}`}>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">{leave.leave_type}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-muted-foreground" />
                        <span className="text-sm">
                          {formatDate(leave.start_date)} - {formatDate(leave.end_date)}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        ({calculateDays(leave.start_date, leave.end_date)} days)
                      </span>
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      <p className="truncate" title={leave.reason}>{leave.reason}</p>
                    </TableCell>
                    <TableCell>
                      {leave.destination_address ? (
                        <div className="flex items-center gap-1 text-sm">
                          <MapPin size={14} className="text-muted-foreground" />
                          <span className="truncate max-w-[150px]" title={leave.destination_address}>
                            {leave.destination_address}
                          </span>
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell>{getStatusBadge(leave.status)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(leave.created_at)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>

      {/* Status Tracker Legend */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-medium mb-3">Leave Status Guide</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg">
              <Clock size={20} className="text-amber-600" />
              <div>
                <p className="font-medium text-amber-800">Pending</p>
                <p className="text-xs text-amber-700">Awaiting admin approval</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <Check size={20} className="text-green-600" />
              <div>
                <p className="font-medium text-green-800">Approved</p>
                <p className="text-xs text-green-700">Leave has been approved</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
              <X size={20} className="text-red-600" />
              <div>
                <p className="font-medium text-red-800">Rejected</p>
                <p className="text-xs text-red-700">Leave was not approved</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Apply Leave Modal */}
      <Dialog open={showApplyModal} onOpenChange={setShowApplyModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center gap-2">
              <ClipboardText size={20} />
              Apply for Leave
            </DialogTitle>
            <DialogDescription>
              Submit a leave application for admin approval
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Leave Type *</Label>
              <Select 
                value={formData.leave_type} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, leave_type: value }))}
              >
                <SelectTrigger data-testid="select-leave-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="casual">Casual Leave</SelectItem>
                  <SelectItem value="medical">Medical Leave</SelectItem>
                  <SelectItem value="emergency">Emergency Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">From Date *</Label>
                <Input
                  id="start_date"
                  name="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  data-testid="input-start-date"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end_date">To Date *</Label>
                <Input
                  id="end_date"
                  name="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={handleInputChange}
                  min={formData.start_date || new Date().toISOString().split('T')[0]}
                  required
                  data-testid="input-end-date"
                />
              </div>
            </div>

            {formData.start_date && formData.end_date && (
              <div className="p-3 bg-muted rounded-lg text-center">
                <span className="text-sm text-muted-foreground">Duration: </span>
                <span className="font-medium">{calculateDays(formData.start_date, formData.end_date)} days</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Leave *</Label>
              <Textarea
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                placeholder="Please provide a detailed reason for your leave request..."
                rows={3}
                required
                data-testid="input-reason"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="destination_address">Destination Address</Label>
              <Input
                id="destination_address"
                name="destination_address"
                value={formData.destination_address}
                onChange={handleInputChange}
                placeholder="Where will you be going during leave?"
                data-testid="input-destination"
              />
              <p className="text-xs text-muted-foreground">
                Provide the address where you will be staying during your leave
              </p>
            </div>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-3">
                <Info size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">Note:</p>
                  <ul className="list-disc list-inside text-blue-700 mt-1">
                    <li>Leave applications require admin approval</li>
                    <li>Your parents will be notified once approved</li>
                    <li>Emergency leaves may be processed faster</li>
                  </ul>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowApplyModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} data-testid="submit-leave">
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                Submit Application
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
