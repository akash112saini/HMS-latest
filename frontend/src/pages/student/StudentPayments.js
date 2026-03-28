import { useState, useEffect } from 'react';
import { studentDashboardAPI } from '../../lib/api';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { ScrollArea } from '../../components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import { toast } from 'sonner';
import {
  CurrencyInr,
  Calendar,
  Clock,
  Check,
  Warning,
  Spinner,
} from '@phosphor-icons/react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function StudentPayments() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const response = await studentDashboardAPI.getPayments();
      setData(response.data);
    } catch (error) {
      toast.error('Failed to load payment information');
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

  if (!data) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        Unable to load payment data.
      </div>
    );
  }

  const { current_month, next_due, payment_history, due_payments, outstanding_balance, total_paid, monthly_fee, due_day } = data;
  const daysRemaining = next_due?.days_remaining ?? 0;
  const isOverdue = daysRemaining < 0;
  const isDueToday = daysRemaining === 0;
  const isUpcoming = daysRemaining > 0 && daysRemaining <= 5;

  return (
    <div className="space-y-6" data-testid="student-payments-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Payments</h1>
          <p className="text-muted-foreground">View your payment status and history</p>
        </div>
        {outstanding_balance > 0 && (
          <Badge className="bg-red-100 text-red-700 border-red-200 px-4 py-1 text-sm font-semibold">
            Outstanding: {formatCurrency(outstanding_balance)}
          </Badge>
        )}
      </div>

      {/* Payment Due Countdown Card */}
      <Card
        className={`overflow-hidden border-2 ${
          current_month?.is_paid
            ? 'border-green-300 bg-green-50/30'
            : isOverdue
            ? 'border-red-300 bg-red-50/30'
            : isUpcoming || isDueToday
            ? 'border-amber-300 bg-amber-50/30'
            : 'border-border'
        }`}
        data-testid="payment-countdown-card"
      >
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Status Icon */}
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center shrink-0 ${
                current_month?.is_paid
                  ? 'bg-green-100'
                  : isOverdue
                  ? 'bg-red-100'
                  : 'bg-amber-100'
              }`}
            >
              {current_month?.is_paid ? (
                <Check size={40} className="text-green-600" weight="bold" />
              ) : isOverdue ? (
                <Warning size={40} className="text-red-600" weight="bold" />
              ) : (
                <Clock size={40} className="text-amber-600" weight="bold" />
              )}
            </div>

            {/* Status Info */}
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-lg font-semibold mb-1">
                {current_month?.month_name} {current_month?.year}
              </h2>

              {current_month?.is_paid ? (
                <div>
                  <Badge className="bg-green-100 text-green-700 border-green-200 mb-2">
                    <Check size={14} className="mr-1" />
                    Paid
                  </Badge>
                  <p className="text-sm text-muted-foreground">
                    Paid on {formatDate(current_month.payment_date)}
                  </p>
                </div>
              ) : (
                <div>
                  <Badge
                    className={`mb-2 ${
                      isOverdue
                        ? 'bg-red-100 text-red-700 border-red-200'
                        : 'bg-amber-100 text-amber-700 border-amber-200'
                    }`}
                  >
                    {isOverdue ? (
                      <>
                        <Warning size={14} className="mr-1" />
                        Overdue
                      </>
                    ) : (
                      <>
                        <Clock size={14} className="mr-1" />
                        Pending
                      </>
                    )}
                  </Badge>
                  <p className="text-sm text-muted-foreground">{next_due?.message}</p>
                </div>
              )}
            </div>

            {/* Countdown / Amount */}
            <div className="text-center shrink-0">
              {!current_month?.is_paid && (
                <div
                  className={`text-5xl font-bold tabular-nums ${
                    isOverdue ? 'text-red-600' : isUpcoming || isDueToday ? 'text-amber-600' : 'text-foreground'
                  }`}
                  data-testid="days-remaining"
                >
                  {isOverdue ? `${Math.abs(daysRemaining)}` : daysRemaining}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {current_month?.is_paid
                  ? `Amount: ${formatCurrency(current_month.amount_paid)}`
                  : isOverdue
                  ? 'days overdue'
                  : isDueToday
                  ? 'due today'
                  : 'days remaining'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="stat-card" data-testid="monthly-fee-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <CurrencyInr size={20} className="text-primary" />
              </div>
              <div>
                <p className="label-overline">Monthly Fee</p>
                <p className="text-xl font-bold">{formatCurrency(monthly_fee || 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card" data-testid="due-day-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Calendar size={20} className="text-primary" />
              </div>
              <div>
                <p className="label-overline">Due Day</p>
                <p className="text-xl font-bold">
                  {due_day}<sup className="text-xs">th</sup>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card" data-testid="total-paid-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <Check size={20} className="text-green-600" />
              </div>
              <div>
                <p className="label-overline">Total Paid</p>
                <p className="text-xl font-bold text-green-600">{formatCurrency(total_paid || 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card border-red-200" data-testid="outstanding-balance-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
                <Warning size={20} className="text-red-600" />
              </div>
              <div>
                <p className="label-overline">Outstanding</p>
                <p className="text-xl font-bold text-red-600">{formatCurrency(outstanding_balance || 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Due Payments Section */}
      {due_payments?.length > 0 && (
        <Card className="table-container border-red-100" data-testid="due-payments-table">
          <CardHeader className="bg-red-50/50">
            <CardTitle className="text-lg flex items-center gap-2 text-red-700">
              <Warning size={18} />
              Pending & Overdue Fees
            </CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {due_payments.map((fee) => (
                <TableRow key={fee.id}>
                  <TableCell className="font-medium capitalize">{fee.fee_type}</TableCell>
                  <TableCell className="text-red-600 font-semibold">{formatCurrency(fee.amount)}</TableCell>
                  <TableCell>{formatDate(fee.due_date)}</TableCell>
                  <TableCell>
                    <Badge className={fee.status === 'overdue' ? 'badge-danger' : 'badge-warning'}>
                      {fee.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Payment History */}
      <Card className="table-container" data-testid="payment-history-table">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CurrencyInr size={18} />
            Payment History
          </CardTitle>
        </CardHeader>
        <ScrollArea className="max-h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month/Reference</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date Paid</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(!payment_history || payment_history.length === 0) ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No payment records yet
                  </TableCell>
                </TableRow>
              ) : (
                payment_history.map((payment, idx) => (
                  <TableRow key={payment.id || idx}>
                    <TableCell className="font-medium">
                      {payment.for_month ? `${MONTHS[payment.for_month - 1]} ${payment.for_year}` : payment.remarks || 'Payment'}
                    </TableCell>
                    <TableCell className="text-green-600 font-medium">{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>{formatDate(payment.payment_date)}</TableCell>
                    <TableCell className="capitalize">{payment.payment_method}</TableCell>
                    <TableCell>
                      <Badge className="badge-success">
                        <Check size={14} className="mr-1" />
                        {payment.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  );
}
