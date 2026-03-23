import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI, attendanceAPI } from '../lib/api';
import { formatCurrency } from '../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import {
  Users,
  Door,
  CurrencyInr,
  Calendar,
  Warning,
  ArrowRight,
  TrendUp,
  ClipboardText,
} from '@phosphor-icons/react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [attendanceReport, setAttendanceReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, attendanceRes] = await Promise.all([
        dashboardAPI.getStats(),
        attendanceAPI.getReport(),
      ]);
      setStats(statsRes.data);
      setAttendanceReport(attendanceRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, subtitle, icon: Icon, trend, color = 'primary' }) => (
    <Card className="stat-card animate-fade-in" data-testid={`stat-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-0">
        <div className="flex items-start justify-between">
          <div>
            <p className="label-overline">{title}</p>
            <p className="text-3xl font-heading font-bold mt-2">{value}</p>
            {subtitle && (
              <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
            color === 'success' ? 'bg-green-50 text-green-600' :
            color === 'warning' ? 'bg-amber-50 text-amber-600' :
            color === 'danger' ? 'bg-red-50 text-red-600' :
            'bg-primary/10 text-primary'
          }`}>
            <Icon size={24} weight="duotone" />
          </div>
        </div>
        {trend !== undefined && (
          <div className="flex items-center gap-1 mt-3 text-sm">
            <TrendUp size={14} className={trend >= 0 ? 'text-green-600' : 'text-red-600 rotate-180'} />
            <span className={trend >= 0 ? 'text-green-600' : 'text-red-600'}>
              {Math.abs(trend)}%
            </span>
            <span className="text-muted-foreground">from last week</span>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const QuickAction = ({ to, label, icon: Icon, description }) => (
    <Link to={to} className="quick-action group" data-testid={`quick-action-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
        <Icon size={20} weight="duotone" />
      </div>
      <div className="flex-1">
        <p className="font-medium">{label}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <ArrowRight size={18} className="text-muted-foreground group-hover:text-primary transition-colors" />
    </Link>
  );

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in" data-testid="dashboard-loading">
        <div className="stats-grid">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8" data-testid="dashboard-page">
      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard
          title="Total Students"
          value={stats?.total_students || 0}
          subtitle="Active registrations"
          icon={Users}
        />
        <StatCard
          title="Room Occupancy"
          value={`${stats?.occupancy_rate || 0}%`}
          subtitle={`${stats?.occupied_rooms || 0} of ${stats?.total_rooms || 0} rooms`}
          icon={Door}
          color="success"
        />
        <StatCard
          title="Pending Fees"
          value={formatCurrency(stats?.total_pending_amount || 0)}
          subtitle={`${stats?.pending_fees_count || 0} invoices pending`}
          icon={CurrencyInr}
          color="warning"
        />
        <StatCard
          title="Today's Attendance"
          value={`${stats?.attendance_rate || 0}%`}
          subtitle={`${stats?.present_today || 0} present today`}
          icon={Calendar}
          color="primary"
        />
      </div>

      {/* Alerts & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts */}
        <Card className="animate-fade-in stagger-1" data-testid="alerts-card">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <Warning size={20} className="text-amber-500" />
              Alerts & Reminders
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats?.overdue_fees_count > 0 && (
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                <div className="flex items-center gap-3">
                  <div className="status-dot danger" />
                  <div>
                    <p className="font-medium text-red-900">{stats.overdue_fees_count} Overdue Fees</p>
                    <p className="text-sm text-red-700">{formatCurrency(stats.total_overdue_amount)} pending</p>
                  </div>
                </div>
                <Link to="/fees">
                  <Badge variant="outline" className="border-red-200 text-red-700">View</Badge>
                </Link>
              </div>
            )}

            {stats?.pending_leaves > 0 && (
              <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-100">
                <div className="flex items-center gap-3">
                  <div className="status-dot warning" />
                  <div>
                    <p className="font-medium text-amber-900">{stats.pending_leaves} Pending Leave Requests</p>
                    <p className="text-sm text-amber-700">Awaiting approval</p>
                  </div>
                </div>
                <Link to="/leaves">
                  <Badge variant="outline" className="border-amber-200 text-amber-700">Review</Badge>
                </Link>
              </div>
            )}

            {stats?.available_rooms > 0 && (
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                <div className="flex items-center gap-3">
                  <div className="status-dot success" />
                  <div>
                    <p className="font-medium text-green-900">{stats.available_rooms} Rooms Available</p>
                    <p className="text-sm text-green-700">Ready for allocation</p>
                  </div>
                </div>
                <Link to="/rooms">
                  <Badge variant="outline" className="border-green-200 text-green-700">Allocate</Badge>
                </Link>
              </div>
            )}

            {!stats?.overdue_fees_count && !stats?.pending_leaves && !stats?.available_rooms && (
              <div className="text-center py-6 text-muted-foreground">
                <p>No pending alerts</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="animate-fade-in stagger-2" data-testid="quick-actions-card">
          <CardHeader>
            <CardTitle className="font-heading">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <QuickAction
              to="/students"
              label="Add Student"
              icon={Users}
              description="Register new student"
            />
            <QuickAction
              to="/fees"
              label="Generate Invoice"
              icon={CurrencyInr}
              description="Create fee invoice"
            />
            <QuickAction
              to="/attendance"
              label="Mark Attendance"
              icon={Calendar}
              description="Record daily attendance"
            />
            <QuickAction
              to="/leaves"
              label="Manage Leaves"
              icon={ClipboardText}
              description="Review leave requests"
            />
          </CardContent>
        </Card>
      </div>

      {/* Attendance Overview */}
      {attendanceReport && (
        <Card className="animate-fade-in stagger-3" data-testid="attendance-overview">
          <CardHeader>
            <CardTitle className="font-heading">Today's Attendance Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="label-overline">Total</p>
                <p className="text-2xl font-bold mt-1">{attendanceReport.total_students}</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="label-overline text-green-700">Present</p>
                <p className="text-2xl font-bold text-green-700 mt-1">{attendanceReport.present}</p>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <p className="label-overline text-red-700">Absent</p>
                <p className="text-2xl font-bold text-red-700 mt-1">{attendanceReport.absent}</p>
              </div>
              <div className="text-center p-4 bg-amber-50 rounded-lg">
                <p className="label-overline text-amber-700">On Leave</p>
                <p className="text-2xl font-bold text-amber-700 mt-1">{attendanceReport.on_leave}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
