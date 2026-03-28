import { useState, useEffect } from 'react';
import { paymentsAPI, studentsAPI } from '../lib/api';
import { formatCurrency, formatDate } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { ScrollArea } from '../components/ui/scroll-area';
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
import { 
  CurrencyInr, 
  Warning, 
  Clock, 
  Check, 
  Users,
  Calendar,
  Eye,
  Plus,
  Spinner,
  CaretLeft,
  CaretRight,
  MagnifyingGlass,
  Archive
} from '@phosphor-icons/react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function PaymentDashboard() {
  const { isAdmin, hasPermission } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('current');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Student History Modal
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [historyData, setHistoryData] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  
  // Record Payment Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    student_id: '',
    amount: '',
    for_month: new Date().getMonth() + 1,
    for_year: new Date().getFullYear(),
    payment_method: 'cash',
    remarks: ''
  });
  const [submitting, setSubmitting] = useState(false);
  
  // Archive Data
  const [archiveData, setArchiveData] = useState(null);
  const [archiveYear, setArchiveYear] = useState(new Date().getFullYear());
  const [archiveMonth, setArchiveMonth] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await paymentsAPI.getDashboard();
      setDashboardData(response.data);
    } catch (error) {
      toast.error('Failed to load payment dashboard');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentHistory = async (studentId) => {
    setLoadingHistory(true);
    try {
      const response = await paymentsAPI.getStudentHistory(studentId);
      setHistoryData(response.data);
    } catch (error) {
      toast.error('Failed to load payment history');
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchArchive = async () => {
    try {
      const params = { year: archiveYear };
      if (archiveMonth) {
        params.month = parseInt(archiveMonth);
      }
      const response = await paymentsAPI.getArchive(params);
      setArchiveData(response.data);
    } catch (error) {
      toast.error('Failed to load archive');
    }
  };

  const handleStudentClick = (student) => {
    setSelectedStudent(student);
    setShowHistoryModal(true);
    fetchStudentHistory(student.student_id);
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!paymentForm.student_id || !paymentForm.amount) {
      toast.error('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await paymentsAPI.recordPayment({
        ...paymentForm,
        amount: parseFloat(paymentForm.amount),
        for_month: parseInt(paymentForm.for_month),
        for_year: parseInt(paymentForm.for_year)
      });
      toast.success('Payment recorded successfully');
      setShowPaymentModal(false);
      resetPaymentForm();
      fetchDashboard();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  const resetPaymentForm = () => {
    setPaymentForm({
      student_id: '',
      amount: '',
      for_month: new Date().getMonth() + 1,
      for_year: new Date().getFullYear(),
      payment_method: 'cash',
      remarks: ''
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'overdue':
        return <Badge className="status-overdue bg-red-100 text-red-700 border-red-200"><Warning size={14} className="mr-1" />Overdue</Badge>;
      case 'upcoming':
        return <Badge className="status-upcoming bg-amber-100 text-amber-700 border-amber-200"><Clock size={14} className="mr-1" />Upcoming</Badge>;
      case 'paid':
        return <Badge className="status-paid bg-green-100 text-green-700 border-green-200"><Check size={14} className="mr-1" />Paid</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredStudents = dashboardData?.students?.filter((student) => {
    const matchesSearch = student.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || student.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spinner className="animate-spin" size={32} />
      </div>
    );
  }

  const { summary, month_name, current_year } = dashboardData || {};

  return (
    <div className="space-y-6" data-testid="payment-dashboard-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Payment Dashboard</h1>
          <p className="text-muted-foreground">{month_name} {current_year} - Monthly Payment Tracking</p>
        </div>
        {hasPermission('record_payments') && (
          <Button 
            onClick={() => setShowPaymentModal(true)}
            className="rounded-full"
            data-testid="record-payment-btn"
          >
            <Plus size={18} className="mr-2" />
            Record Payment
          </Button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="stat-card">
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-2">
              <Users size={20} className="text-primary" />
            </div>
            <p className="label-overline">Total Students</p>
            <p className="text-2xl font-bold">{summary?.total_students || 0}</p>
          </CardContent>
        </Card>
        <Card className="stat-card border-red-200 bg-red-50/50">
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center mx-auto mb-2">
              <Warning size={20} className="text-red-600" />
            </div>
            <p className="label-overline text-red-700">Overdue</p>
            <p className="text-2xl font-bold text-red-600">{summary?.overdue || 0}</p>
          </CardContent>
        </Card>
        <Card className="stat-card border-amber-200 bg-amber-50/50">
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center mx-auto mb-2">
              <Clock size={20} className="text-amber-600" />
            </div>
            <p className="label-overline text-amber-700">Upcoming</p>
            <p className="text-2xl font-bold text-amber-600">{summary?.upcoming || 0}</p>
          </CardContent>
        </Card>
        <Card className="stat-card border-green-200 bg-green-50/50">
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center mx-auto mb-2">
              <Check size={20} className="text-green-600" />
            </div>
            <p className="label-overline text-green-700">Paid</p>
            <p className="text-2xl font-bold text-green-600">{summary?.paid || 0}</p>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-2">
              <CurrencyInr size={20} className="text-primary" />
            </div>
            <p className="label-overline">Collected</p>
            <p className="text-2xl font-bold">{formatCurrency(summary?.total_collected || 0)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Collection Progress */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Collection Rate for {month_name}</span>
            <span className="text-sm font-bold text-primary">{summary?.collection_rate || 0}%</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-green-500 rounded-full transition-all duration-500"
              style={{ width: `${summary?.collection_rate || 0}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>Expected: {formatCurrency(summary?.total_expected || 0)}</span>
            <span>Collected: {formatCurrency(summary?.total_collected || 0)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="current" data-testid="tab-current">Current Month</TabsTrigger>
          <TabsTrigger value="archive" data-testid="tab-archive">
            <Archive size={16} className="mr-2" />
            Archive
          </TabsTrigger>
        </TabsList>

        {/* Current Month View */}
        <TabsContent value="current" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <MagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search by name or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                      data-testid="search-input"
                    />
                  </div>
                </div>
                <div className="w-48">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger data-testid="status-filter">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="overdue">Overdue (Red)</SelectItem>
                      <SelectItem value="upcoming">Upcoming (Yellow)</SelectItem>
                      <SelectItem value="paid">Paid (Green)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Status Table */}
          <Card className="table-container" data-testid="payment-status-table">
            <ScrollArea className="max-h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student Name</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Due Day</TableHead>
                    <TableHead>Monthly Fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No students found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredStudents.map((student) => (
                      <TableRow 
                        key={student.student_id}
                        className={`
                          ${student.status === 'overdue' ? 'bg-red-50/50' : ''}
                          ${student.status === 'upcoming' ? 'bg-amber-50/50' : ''}
                          ${student.status === 'paid' ? 'bg-green-50/30' : ''}
                        `}
                        data-testid={`student-row-${student.student_id}`}
                      >
                        <TableCell>
                          <button
                            className="font-medium text-left hover:text-primary hover:underline cursor-pointer"
                            onClick={() => handleStudentClick(student)}
                            data-testid={`student-name-${student.student_id}`}
                          >
                            {student.student_name}
                          </button>
                          <p className="text-xs text-muted-foreground">{student.email}</p>
                        </TableCell>
                        <TableCell>{student.room_number || '-'}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Calendar size={14} className="text-muted-foreground" />
                            <span>{student.due_day}<sup>th</sup></span>
                          </div>
                        </TableCell>
                        <TableCell>{formatCurrency(student.monthly_fee)}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {getStatusBadge(student.status)}
                            <p className="text-xs text-muted-foreground">{student.status_message}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {student.payment_date ? (
                            <div>
                              <p className="text-sm">{formatDate(student.payment_date)}</p>
                              <p className="text-xs text-muted-foreground capitalize">{student.payment_method}</p>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleStudentClick(student)}
                              data-testid={`view-history-${student.student_id}`}
                            >
                              <Eye size={18} />
                            </Button>
                            {student.status !== 'paid' && hasPermission('record_payments') && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => {
                                  setPaymentForm(prev => ({
                                    ...prev,
                                    student_id: student.student_id,
                                    amount: student.monthly_fee.toString()
                                  }));
                                  setShowPaymentModal(true);
                                }}
                                data-testid={`pay-${student.student_id}`}
                              >
                                <Check size={14} className="mr-1" />
                                Pay
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>

        {/* Archive View */}
        <TabsContent value="archive" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4 items-end">
                <div className="w-32">
                  <Label className="mb-2 block">Year</Label>
                  <Select value={archiveYear.toString()} onValueChange={(v) => setArchiveYear(parseInt(v))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[2024, 2025, 2026].map(year => (
                        <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-40">
                  <Label className="mb-2 block">Month (Optional)</Label>
                  <Select value={archiveMonth} onValueChange={setArchiveMonth}>
                    <SelectTrigger>
                      <SelectValue placeholder="All months" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All months</SelectItem>
                      {MONTHS.map((month, idx) => (
                        <SelectItem key={idx} value={(idx + 1).toString()}>{month}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={fetchArchive} data-testid="fetch-archive-btn">
                  <MagnifyingGlass size={16} className="mr-2" />
                  View Archive
                </Button>
              </div>
            </CardContent>
          </Card>

          {archiveData && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="stat-card">
                  <CardContent className="p-4">
                    <p className="label-overline">Total Payments</p>
                    <p className="text-2xl font-bold">{archiveData.total_payments}</p>
                  </CardContent>
                </Card>
                <Card className="stat-card">
                  <CardContent className="p-4">
                    <p className="label-overline">Total Amount</p>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(archiveData.total_amount)}</p>
                  </CardContent>
                </Card>
                <Card className="stat-card">
                  <CardContent className="p-4">
                    <p className="label-overline">Monthly Breakdown</p>
                    <p className="text-2xl font-bold">{Object.keys(archiveData.monthly_summary).length} months</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="table-container">
                <CardHeader>
                  <CardTitle className="text-lg">Payment Records</CardTitle>
                </CardHeader>
                <ScrollArea className="max-h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Month/Year</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Payment Date</TableHead>
                        <TableHead>Method</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {archiveData.payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>
                            <p className="font-medium">{payment.student_name}</p>
                            <p className="text-xs text-muted-foreground">{payment.student_email}</p>
                          </TableCell>
                          <TableCell>{MONTHS[payment.for_month - 1]} {payment.for_year}</TableCell>
                          <TableCell>{formatCurrency(payment.amount)}</TableCell>
                          <TableCell>{formatDate(payment.payment_date)}</TableCell>
                          <TableCell className="capitalize">{payment.payment_method}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Student Payment History Modal */}
      <Dialog open={showHistoryModal} onOpenChange={setShowHistoryModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center gap-2">
              <CurrencyInr size={20} />
              Payment History - {selectedStudent?.student_name}
            </DialogTitle>
            <DialogDescription>
              Complete payment history and current status
            </DialogDescription>
          </DialogHeader>

          {loadingHistory ? (
            <div className="flex justify-center py-8">
              <Spinner className="animate-spin" size={32} />
            </div>
          ) : historyData ? (
            <div className="space-y-6">
              {/* Current Status */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="label-overline">Registration Date</p>
                    <p className="font-medium">{historyData.student.registration_date || 'Not set'}</p>
                  </div>
                  <div>
                    <p className="label-overline">Monthly Due Day</p>
                    <p className="font-medium">{historyData.student.due_day}<sup>th</sup> of each month</p>
                  </div>
                  <div>
                    <p className="label-overline">Monthly Fee</p>
                    <p className="font-medium">{formatCurrency(historyData.student.monthly_fee)}</p>
                  </div>
                  <div>
                    <p className="label-overline">Current Status</p>
                    {getStatusBadge(historyData.current_status.status)}
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="stat-card">
                  <CardContent className="p-4 text-center">
                    <p className="label-overline">Total Payments</p>
                    <p className="text-2xl font-bold">{historyData.payment_count}</p>
                  </CardContent>
                </Card>
                <Card className="stat-card">
                  <CardContent className="p-4 text-center">
                    <p className="label-overline">Total Paid</p>
                    <p className="text-2xl font-bold text-green-600">{formatCurrency(historyData.total_paid)}</p>
                  </CardContent>
                </Card>
              </div>

              {/* Payment History */}
              <div>
                <h3 className="font-medium mb-3">Payment Records</h3>
                <ScrollArea className="max-h-[300px] border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Month/Year</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Method</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {historyData.payments.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                            No payment records found
                          </TableCell>
                        </TableRow>
                      ) : (
                        historyData.payments.map((payment) => (
                          <TableRow key={payment.id}>
                            <TableCell className="font-medium">
                              {MONTHS[payment.for_month - 1]} {payment.for_year}
                            </TableCell>
                            <TableCell>{formatCurrency(payment.amount)}</TableCell>
                            <TableCell>{formatDate(payment.payment_date)}</TableCell>
                            <TableCell className="capitalize">{payment.payment_method}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Record Payment Modal */}
      <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center gap-2">
              <CurrencyInr size={20} />
              Record Payment
            </DialogTitle>
            <DialogDescription>
              Record a monthly hostel payment
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div className="space-y-2">
              <Label>Student *</Label>
              <Select 
                value={paymentForm.student_id} 
                onValueChange={(value) => {
                  const student = dashboardData?.students?.find(s => s.student_id === value);
                  setPaymentForm(prev => ({ 
                    ...prev, 
                    student_id: value,
                    amount: student?.monthly_fee?.toString() || prev.amount
                  }));
                }}
              >
                <SelectTrigger data-testid="select-student">
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {dashboardData?.students?.filter(s => s.status !== 'paid').map((student) => (
                    <SelectItem key={student.student_id} value={student.student_id}>
                      {student.student_name} - {getStatusBadge(student.status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Month *</Label>
                <Select 
                  value={paymentForm.for_month.toString()} 
                  onValueChange={(value) => setPaymentForm(prev => ({ ...prev, for_month: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MONTHS.map((month, idx) => (
                      <SelectItem key={idx} value={(idx + 1).toString()}>{month}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Year *</Label>
                <Select 
                  value={paymentForm.for_year.toString()} 
                  onValueChange={(value) => setPaymentForm(prev => ({ ...prev, for_year: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[2024, 2025, 2026].map(year => (
                      <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount (₹) *</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                data-testid="input-amount"
              />
            </div>

            <div className="space-y-2">
              <Label>Payment Method</Label>
              <Select 
                value={paymentForm.payment_method} 
                onValueChange={(value) => setPaymentForm(prev => ({ ...prev, payment_method: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks (Optional)</Label>
              <Input
                id="remarks"
                value={paymentForm.remarks}
                onChange={(e) => setPaymentForm(prev => ({ ...prev, remarks: e.target.value }))}
                placeholder="Any additional notes"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowPaymentModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} data-testid="submit-payment">
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                Record Payment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
