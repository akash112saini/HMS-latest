import { useState, useEffect } from 'react';
import { studentDashboardAPI } from '../../lib/api';
import { formatDate } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/button';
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
  Calendar, 
  Check, 
  X, 
  Clock, 
  Spinner,
  MapPin,
  Wifi,
  CheckCircle,
  XCircle,
  MinusCircle,
  Info
} from '@phosphor-icons/react';

export default function StudentAttendance() {
  const { user } = useAuth();
  const [attendanceData, setAttendanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const response = await studentDashboardAPI.getAttendance();
      setAttendanceData(response.data);
    } catch (error) {
      toast.error('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async () => {
    setMarking(true);
    try {
      // Get current location (optional)
      let locationData = {};
      if (navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 5000,
              enableHighAccuracy: true
            });
          });
          locationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };
        } catch (geoError) {
          console.log('Geolocation not available:', geoError);
        }
      }

      await studentDashboardAPI.markAttendance(locationData);
      toast.success('Attendance marked successfully!');
      fetchAttendance();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to mark attendance');
    } finally {
      setMarking(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present':
        return <CheckCircle size={18} weight="fill" className="text-green-500" />;
      case 'absent':
        return <XCircle size={18} weight="fill" className="text-red-500" />;
      case 'leave':
        return <MinusCircle size={18} weight="fill" className="text-amber-500" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spinner className="animate-spin" size={32} />
      </div>
    );
  }

  const { attendance, stats, today_marked, today_status } = attendanceData || {};

  return (
    <div className="space-y-6" data-testid="student-attendance-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">My Attendance</h1>
          <p className="text-muted-foreground">View and mark your daily attendance</p>
        </div>
      </div>

      {/* Today's Status & Mark Attendance */}
      <Card className="bg-primary/5 border-primary/20" data-testid="today-attendance-card">
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Calendar size={20} />
            Today's Attendance - {formatDate(new Date().toISOString())}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {today_marked ? (
                <>
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                    <Check size={32} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold">
                      {today_status === 'present' ? 'Present' : 
                       today_status === 'absent' ? 'Absent' : 'On Leave'}
                    </p>
                    <p className="text-sm text-muted-foreground">Attendance marked for today</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center">
                    <Clock size={32} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold">Not Marked</p>
                    <p className="text-sm text-muted-foreground">Mark your attendance now</p>
                  </div>
                </>
              )}
            </div>
            
            {!today_marked && (
              <Button 
                onClick={handleMarkAttendance}
                disabled={marking}
                className="rounded-full"
                data-testid="mark-attendance-btn"
              >
                {marking ? (
                  <Spinner className="animate-spin mr-2" size={18} />
                ) : (
                  <Check size={18} className="mr-2" />
                )}
                Mark Present
              </Button>
            )}
          </div>

          {!today_marked && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-3">
                <Info size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">Self Attendance Guidelines:</p>
                  <ul className="list-disc list-inside space-y-1 text-blue-700">
                    <li>Mark attendance only when you are in the hostel premises</li>
                    <li>Attendance can only be marked once per day</li>
                    <li>False attendance may result in disciplinary action</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Attendance Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="stat-card">
          <CardContent className="p-4 text-center">
            <p className="label-overline">Total Days</p>
            <p className="text-2xl font-bold mt-1">{stats?.total_records || 0}</p>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-4 text-center">
            <p className="label-overline text-green-700">Present</p>
            <p className="text-2xl font-bold text-green-700 mt-1">{stats?.present || 0}</p>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-4 text-center">
            <p className="label-overline text-red-700">Absent</p>
            <p className="text-2xl font-bold text-red-700 mt-1">{stats?.absent || 0}</p>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-4 text-center">
            <p className="label-overline">Attendance %</p>
            <p className="text-2xl font-bold text-primary mt-1">{stats?.attendance_percentage || 0}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Progress Bar */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Attendance Rate</span>
            <span className="text-sm font-bold text-primary">{stats?.attendance_percentage || 0}%</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                (stats?.attendance_percentage || 0) >= 75 ? 'bg-green-500' :
                (stats?.attendance_percentage || 0) >= 50 ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${stats?.attendance_percentage || 0}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {(stats?.attendance_percentage || 0) >= 75 
              ? '✓ Good attendance! Keep it up.' 
              : 'Attendance below 75%. Please improve your attendance.'}
          </p>
        </CardContent>
      </Card>

      {/* Attendance History */}
      <Card className="table-container" data-testid="attendance-history">
        <CardHeader>
          <CardTitle className="text-lg">Attendance History</CardTitle>
        </CardHeader>
        <ScrollArea className="h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Check In</TableHead>
                <TableHead>Check Out</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendance?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No attendance records found
                  </TableCell>
                </TableRow>
              ) : (
                attendance?.map((record) => (
                  <TableRow key={record.id} data-testid={`attendance-row-${record.date}`}>
                    <TableCell className="font-medium">{formatDate(record.date)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(record.status)}
                        <Badge className={
                          record.status === 'present' ? 'badge-success' :
                          record.status === 'absent' ? 'badge-danger' : 'badge-warning'
                        }>
                          {record.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>{record.check_in_time || '-'}</TableCell>
                    <TableCell>{record.check_out_time || '-'}</TableCell>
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
