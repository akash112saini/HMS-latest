import { useState, useEffect } from 'react';
import { feesAPI, studentsAPI } from '../lib/api';
import { formatCurrency, formatDate, getStatusColor } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { toast } from 'sonner';
import { Plus, Lightning, CurrencyInr, Spinner, Check, Warning } from '@phosphor-icons/react';

const ELECTRICITY_RATE = 13;

export default function Fees() {
  const { isAdmin, hasPermission } = useAuth();
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showElectricityModal, setShowElectricityModal] = useState(false);
  const [formData, setFormData] = useState({
    student_id: '',
    fee_type: 'rent',
    amount: '',
    due_date: '',
    description: '',
  });
  const [electricityData, setElectricityData] = useState({
    student_id: '',
    units: '',
    due_date: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [feesRes, studentsRes] = await Promise.all([
        feesAPI.getAll(),
        studentsAPI.getAll(),
      ]);
      setFees(feesRes.data);
      setStudents(studentsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleElectricityChange = (e) => {
    const { name, value } = e.target;
    setElectricityData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.student_id || !formData.amount || !formData.due_date) {
      toast.error('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await feesAPI.create({
        ...formData,
        amount: parseFloat(formData.amount),
      });
      toast.success('Fee created successfully');
      setShowAddModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create fee');
    } finally {
      setSubmitting(false);
    }
  };

  const handleElectricitySubmit = async (e) => {
    e.preventDefault();
    if (!electricityData.student_id || !electricityData.units || !electricityData.due_date) {
      toast.error('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await feesAPI.createElectricity(
        electricityData.student_id,
        parseFloat(electricityData.units),
        electricityData.due_date
      );
      toast.success('Electricity bill created successfully');
      setShowElectricityModal(false);
      setElectricityData({ student_id: '', units: '', due_date: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create electricity bill');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayment = async (feeId) => {
    try {
      const response = await feesAPI.pay(feeId, 'cash');
      toast.success(response.data.message);
      fetchData();
    } catch (error) {
      toast.error('Payment failed');
    }
  };

  const resetForm = () => {
    setFormData({
      student_id: '',
      fee_type: 'rent',
      amount: '',
      due_date: '',
      description: '',
    });
  };

  const getStudentName = (id) => students.find((s) => s.id === id)?.name || '-';

  const filteredFees = fees.filter((fee) => {
    if (activeTab === 'all') return true;
    return fee.status === activeTab;
  });

  const totalPending = fees.filter((f) => f.status === 'pending').reduce((sum, f) => sum + f.amount, 0);
  const totalOverdue = fees.filter((f) => f.status === 'overdue').reduce((sum, f) => sum + f.amount, 0);
  const totalPaid = fees.filter((f) => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="space-y-6" data-testid="fees-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Fee Management</h1>
          <p className="text-muted-foreground">Manage invoices and payments</p>
        </div>
        {hasPermission('manage_fees') && (
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => setShowElectricityModal(true)}
              className="rounded-full"
              data-testid="add-electricity-btn"
            >
              <Lightning size={18} className="mr-2" />
              Electricity Bill
            </Button>
            <Button 
              onClick={() => setShowAddModal(true)}
              className="rounded-full"
              data-testid="add-fee-btn"
            >
              <Plus size={18} className="mr-2" />
              Create Invoice
            </Button>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="stat-card">
          <CardContent className="p-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <Warning size={20} className="text-amber-600" />
              </div>
              <div>
                <p className="label-overline">Pending</p>
                <p className="text-xl font-bold text-amber-600">{formatCurrency(totalPending)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
                <CurrencyInr size={20} className="text-red-600" />
              </div>
              <div>
                <p className="label-overline">Overdue</p>
                <p className="text-xl font-bold text-red-600">{formatCurrency(totalOverdue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <Check size={20} className="text-green-600" />
              </div>
              <div>
                <p className="label-overline">Collected</p>
                <p className="text-xl font-bold text-green-600">{formatCurrency(totalPaid)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fees Table */}
      <Card className="table-container" data-testid="fees-table">
        <CardHeader className="border-b">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
              <TabsTrigger value="pending" data-testid="tab-pending">Pending</TabsTrigger>
              <TabsTrigger value="overdue" data-testid="tab-overdue">Overdue</TabsTrigger>
              <TabsTrigger value="paid" data-testid="tab-paid">Paid</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <Spinner className="animate-spin mx-auto" size={24} />
                </TableCell>
              </TableRow>
            ) : filteredFees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No fees found
                </TableCell>
              </TableRow>
            ) : (
              filteredFees.map((fee) => (
                <TableRow key={fee.id} data-testid={`fee-row-${fee.id}`}>
                  <TableCell className="font-medium">{getStudentName(fee.student_id)}</TableCell>
                  <TableCell className="capitalize">
                    <div className="flex items-center gap-2">
                      {fee.fee_type === 'electricity' && <Lightning size={16} />}
                      {fee.fee_type}
                    </div>
                  </TableCell>
                  <TableCell>{formatCurrency(fee.amount)}</TableCell>
                  <TableCell>{formatDate(fee.due_date)}</TableCell>
                  <TableCell>
                    <Badge className={`badge-${getStatusColor(fee.status)}`}>
                      {fee.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {fee.status !== 'paid' && hasPermission('record_payments') && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handlePayment(fee.id)}
                        data-testid={`pay-${fee.id}`}
                      >
                        <Check size={16} className="mr-1" />
                        Mark Paid
                      </Button>
                    )}
                    {fee.status === 'paid' && (
                      <span className="text-sm text-muted-foreground">
                        Paid on {formatDate(fee.paid_date)}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Create Invoice Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Create Invoice</DialogTitle>
            <DialogDescription>Generate a new fee invoice for a student</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Student *</Label>
              <Select 
                value={formData.student_id} 
                onValueChange={(value) => setFormData((prev) => ({ ...prev, student_id: value }))}
              >
                <SelectTrigger data-testid="select-student">
                  <SelectValue placeholder="Select Student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Fee Type *</Label>
              <Select 
                value={formData.fee_type} 
                onValueChange={(value) => setFormData((prev) => ({ ...prev, fee_type: value }))}
              >
                <SelectTrigger data-testid="select-fee-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rent">Rent</SelectItem>
                  <SelectItem value="mess">Mess</SelectItem>
                  <SelectItem value="security_deposit">Security Deposit</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₹) *</Label>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  min="0"
                  value={formData.amount}
                  onChange={handleInputChange}
                  data-testid="input-amount"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="due_date">Due Date *</Label>
                <Input
                  id="due_date"
                  name="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={handleInputChange}
                  data-testid="input-due-date"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Optional description"
                data-testid="input-description"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} data-testid="submit-fee">
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                Create Invoice
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Electricity Bill Modal */}
      <Dialog open={showElectricityModal} onOpenChange={setShowElectricityModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center gap-2">
              <Lightning size={20} />
              Electricity Bill
            </DialogTitle>
            <DialogDescription>
              Calculate electricity bill at ₹{ELECTRICITY_RATE}/unit
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleElectricitySubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Student *</Label>
              <Select 
                value={electricityData.student_id} 
                onValueChange={(value) => setElectricityData((prev) => ({ ...prev, student_id: value }))}
              >
                <SelectTrigger data-testid="electricity-select-student">
                  <SelectValue placeholder="Select Student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="units">Units Consumed *</Label>
                <Input
                  id="units"
                  name="units"
                  type="number"
                  min="0"
                  step="0.1"
                  value={electricityData.units}
                  onChange={handleElectricityChange}
                  data-testid="input-units"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="elec_due_date">Due Date *</Label>
                <Input
                  id="elec_due_date"
                  name="due_date"
                  type="date"
                  value={electricityData.due_date}
                  onChange={handleElectricityChange}
                  data-testid="input-elec-due-date"
                />
              </div>
            </div>

            {electricityData.units && (
              <div className="p-4 bg-muted rounded-lg">
                <p className="label-overline">Calculated Amount</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(parseFloat(electricityData.units) * ELECTRICITY_RATE)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {electricityData.units} units × ₹{ELECTRICITY_RATE}/unit
                </p>
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowElectricityModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} data-testid="submit-electricity">
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                Generate Bill
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
