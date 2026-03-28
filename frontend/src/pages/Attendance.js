import { useState, useEffect, useCallback } from 'react';
import { attendanceAPI } from '../lib/api';
import { formatDate, capitalizeFirst } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Checkbox } from '../components/ui/checkbox';
import { ScrollArea } from '../components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { toast } from 'sonner';
import { 
  Calendar as CalendarIcon, 
  Users, 
  Check, 
  X, 
  Spinner, 
  User,
  CaretLeft,
  CaretRight,
  Clock,
  CheckCircle,
  XCircle,
  MinusCircle
} from '@phosphor-icons/react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Attendance() {
  const { isAdmin, hasPermission } = useAuth();
  const [students, setStudents] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isToday, setIsToday] = useState(true);
  
  // Student Modal State
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [monthlyData, setMonthlyData] = useState(null);
  const [modalYear, setModalYear] = useState(new Date().getFullYear());
  const [modalMonth, setModalMonth] = useState(new Date().getMonth() + 1);
  const [loadingMonthly, setLoadingMonthly] = useState(false);

  // Check if selected date is today
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setIsToday(selectedDate === today);
  }, [selectedDate]);

  // Fetch attendance data when date changes
  useEffect(() => {
    fetchAttendanceData();
  }, [selectedDate]);

  const fetchAttendanceData = async () => {
    setLoading(true);
    try {
      const [dailyRes, reportRes] = await Promise.all([
        attendanceAPI.getDaily(selectedDate),
        attendanceAPI.getReport(selectedDate),
      ]);
      setStudents(dailyRes.data);
      setReport(reportRes.data);
    } catch (error) {
      toast.error('Failed to fetch attendance data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Toggle individual student attendance
  const handleToggleAttendance = async (studentId, currentStatus) => {
    const newStatus = !currentStatus;
    
    // Optimistic update
    setStudents(prev => 
      prev.map(s => 
        s.student_id === studentId 
          ? { ...s, is_present: newStatus }
          : s
      )
    );

    try {
      await attendanceAPI.toggle({
        student_id: studentId,
        date: selectedDate,
        is_present: newStatus
      });
      
      // Show toast notification
      const student = students.find(s => s.student_id === studentId);
      toast.success(
        `${student?.student_name} marked as ${newStatus ? 'Present' : 'Absent'}`,
        { duration: 2000 }
      );
      
      // Refresh report
      const reportRes = await attendanceAPI.getReport(selectedDate);
      setReport(reportRes.data);
    } catch (error) {
      // Revert on error
      setStudents(prev => 
        prev.map(s => 
          s.student_id === studentId 
            ? { ...s, is_present: currentStatus }
            : s
        )
      );
      toast.error('Failed to update attendance');
    }
  };

  // Mark all present
  const handleMarkAllPresent = async () => {
    const updatedStudents = students.map(s => ({ ...s, is_present: true }));
    setStudents(updatedStudents);

    try {
      await attendanceAPI.bulkUpdate({
        date: selectedDate,
        attendance_list: students.map(s => ({
          student_id: s.student_id,
          date: selectedDate,
          is_present: true
        }))
      });
      toast.success('All students marked as present');
      fetchAttendanceData();
    } catch (error) {
      toast.error('Failed to update attendance');
      fetchAttendanceData();
    }
  };

  // Open student modal
  const handleStudentClick = async (student) => {
    setSelectedStudent(student);
    setShowStudentModal(true);
    setModalYear(new Date().getFullYear());
    setModalMonth(new Date().getMonth() + 1);
    fetchStudentMonthly(student.student_id, new Date().getFullYear(), new Date().getMonth() + 1);
  };

  // Fetch student monthly attendance
  const fetchStudentMonthly = async (studentId, year, month) => {
    setLoadingMonthly(true);
    try {
      const response = await attendanceAPI.getStudentMonthly(studentId, year, month);
      setMonthlyData(response.data);
    } catch (error) {
      toast.error('Failed to fetch monthly attendance');
    } finally {
      setLoadingMonthly(false);
    }
  };

  // Navigate months in modal
  const handlePrevMonth = () => {
    let newMonth = modalMonth - 1;
    let newYear = modalYear;
    if (newMonth < 1) {
      newMonth = 12;
      newYear -= 1;
    }
    setModalMonth(newMonth);
    setModalYear(newYear);
    if (selectedStudent) {
      fetchStudentMonthly(selectedStudent.student_id, newYear, newMonth);
    }
  };

  const handleNextMonth = () => {
    let newMonth = modalMonth + 1;
    let newYear = modalYear;
    if (newMonth > 12) {
      newMonth = 1;
      newYear += 1;
    }
    setModalMonth(newMonth);
    setModalYear(newYear);
    if (selectedStudent) {
      fetchStudentMonthly(selectedStudent.student_id, newYear, newMonth);
    }
  };

  // Build calendar grid
  const buildCalendarGrid = () => {
    if (!monthlyData) return [];
    
    const firstDay = new Date(modalYear, modalMonth - 1, 1).getDay();
    const daysInMonth = monthlyData.calendar.length;
    
    const grid = [];
    
    // Add empty cells for days before the first
    for (let i = 0; i < firstDay; i++) {
      grid.push({ empty: true });
    }
    
    // Add days from calendar data
    for (const day of monthlyData.calendar) {
      grid.push(day);
    }
    
    return grid;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present':
        return <CheckCircle size={16} weight="fill" className="text-green-500" />;
      case 'absent':
        return <XCircle size={16} weight="fill" className="text-red-500" />;
      case 'leave':
        return <MinusCircle size={16} weight="fill" className="text-amber-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6" data-testid="attendance-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Attendance System</h1>
          <p className="text-muted-foreground">
            {isToday ? 'Live attendance tracking' : `Historical records for ${formatDate(selectedDate)}`}
          </p>
        </div>
        {hasPermission('mark_attendance') && isToday && (
          <Button 
            onClick={handleMarkAllPresent}
            className="rounded-full"
            data-testid="mark-all-present-btn"
          >
            <Check size={18} className="mr-2" />
            Mark All Present
          </Button>
        )}
      </div>

      {/* Date Picker & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Date Picker Card */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CalendarIcon size={16} />
              Select Date
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="w-full"
              data-testid="date-picker"
            />
            {isToday && (
              <Badge className="mt-2 badge-success">
                Live Today
              </Badge>
            )}
            {!isToday && (
              <Badge variant="outline" className="mt-2">
                Historical View
              </Badge>
            )}
          </CardContent>
        </Card>

        {/* Stats Cards */}
        {report && (
          <>
            <Card className="stat-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                    <Check size={20} className="text-green-600" />
                  </div>
                  <div>
                    <p className="label-overline">Present</p>
                    <p className="text-2xl font-bold text-green-600">{report.present}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
                    <X size={20} className="text-red-600" />
                  </div>
                  <div>
                    <p className="label-overline">Absent</p>
                    <p className="text-2xl font-bold text-red-600">{report.absent}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                    <Clock size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="label-overline">On Leave</p>
                    <p className="text-2xl font-bold text-amber-600">{report.on_leave}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Users size={20} className="text-primary" />
                  </div>
                  <div>
                    <p className="label-overline">Attendance Rate</p>
                    <p className="text-2xl font-bold">{report.attendance_percentage}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Student Attendance List */}
      <Card data-testid="attendance-list-card">
        <CardHeader className="border-b">
          <CardTitle className="font-heading flex items-center gap-2">
            <Users size={20} />
            Student Attendance for {formatDate(selectedDate)}
            {isToday && <Badge className="ml-2 badge-success">Live</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-12">
              <Spinner className="animate-spin" size={32} />
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No students found
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <div className="divide-y divide-border">
                {students.map((student, index) => (
                  <div 
                    key={student.student_id}
                    className={`flex items-center justify-between p-4 hover:bg-muted/50 transition-colors ${
                      student.is_present ? 'bg-green-50/30' : ''
                    }`}
                    data-testid={`student-row-${student.student_id}`}
                  >
                    {/* Student Info - Clickable */}
                    <div 
                      className="flex items-center gap-4 flex-1 cursor-pointer group"
                      onClick={() => handleStudentClick(student)}
                      data-testid={`student-name-${student.student_id}`}
                    >
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User size={20} className="text-primary" />
                      </div>
                      <div>
                        <p className="font-medium group-hover:text-primary group-hover:underline transition-colors">
                          {student.student_name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {student.email} • {student.mobile}
                        </p>
                      </div>
                    </div>

                    {/* Check-in Time */}
                    {student.check_in_time && (
                      <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground mr-4">
                        <Clock size={14} />
                        {student.check_in_time}
                      </div>
                    )}

                    {/* Attendance Status Badge */}
                    <div className="mr-4">
                      <Badge 
                        variant={student.is_present ? 'default' : 'outline'}
                        className={student.is_present ? 'badge-success' : 'badge-danger'}
                      >
                        {student.is_present ? 'Present' : 'Absent'}
                      </Badge>
                    </div>

                    {/* Checkbox */}
                    {hasPermission('mark_attendance') && (
                      <div className="flex items-center">
                        <Checkbox
                          id={`attendance-${student.student_id}`}
                          checked={student.is_present}
                          onCheckedChange={() => handleToggleAttendance(student.student_id, student.is_present)}
                          className="h-6 w-6 border-2"
                          data-testid={`checkbox-${student.student_id}`}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Biometric Integration Info */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-lg">Biometric Integration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground mb-2">
              API endpoint for biometric devices (ZKTeco, eSSL):
            </p>
            <code className="text-sm bg-background px-3 py-2 rounded border block">
              POST /api/attendance/biometric
            </code>
            <p className="text-xs text-muted-foreground mt-2">
              Payload: {`{ "device_id": "...", "employee_id": "...", "timestamp": "...", "event_type": "check_in|check_out" }`}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Student Monthly Attendance Modal */}
      <Dialog open={showStudentModal} onOpenChange={setShowStudentModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center gap-2">
              <User size={20} />
              {selectedStudent?.student_name}'s Attendance
            </DialogTitle>
            <DialogDescription>
              Monthly attendance calendar and statistics
            </DialogDescription>
          </DialogHeader>

          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-4">
            <Button variant="outline" size="icon" onClick={handlePrevMonth}>
              <CaretLeft size={20} />
            </Button>
            <h3 className="font-heading text-lg font-semibold">
              {MONTHS[modalMonth - 1]} {modalYear}
            </h3>
            <Button variant="outline" size="icon" onClick={handleNextMonth}>
              <CaretRight size={20} />
            </Button>
          </div>

          {loadingMonthly ? (
            <div className="flex justify-center py-8">
              <Spinner className="animate-spin" size={32} />
            </div>
          ) : monthlyData ? (
            <>
              {/* Summary Stats */}
              <div className="grid grid-cols-4 gap-3 mb-6">
                <div className="text-center p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Total</p>
                  <p className="text-xl font-bold">{monthlyData.summary.total_days}</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-xs text-green-700 uppercase tracking-wide">Present</p>
                  <p className="text-xl font-bold text-green-700">{monthlyData.summary.present}</p>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <p className="text-xs text-red-700 uppercase tracking-wide">Absent</p>
                  <p className="text-xl font-bold text-red-700">{monthlyData.summary.absent}</p>
                </div>
                <div className="text-center p-3 bg-amber-50 rounded-lg">
                  <p className="text-xs text-amber-700 uppercase tracking-wide">Leave</p>
                  <p className="text-xl font-bold text-amber-700">{monthlyData.summary.on_leave}</p>
                </div>
              </div>

              {/* Attendance Percentage */}
              <div className="mb-6 p-4 bg-primary/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Monthly Attendance Rate</span>
                  <span className="text-2xl font-bold text-primary">
                    {monthlyData.summary.attendance_percentage}%
                  </span>
                </div>
                <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${monthlyData.summary.attendance_percentage}%` }}
                  />
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="border rounded-lg overflow-hidden">
                {/* Weekday Headers */}
                <div className="grid grid-cols-7 bg-muted">
                  {WEEKDAYS.map(day => (
                    <div key={day} className="p-2 text-center text-xs font-medium text-muted-foreground">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7">
                  {buildCalendarGrid().map((day, index) => (
                    <div 
                      key={index}
                      className={`p-2 min-h-[60px] border-t border-l first:border-l-0 flex flex-col items-center ${
                        day.empty ? 'bg-muted/30' : ''
                      } ${
                        day.status === 'present' ? 'bg-green-50' : 
                        day.status === 'absent' ? 'bg-red-50' : 
                        day.status === 'leave' ? 'bg-amber-50' : ''
                      }`}
                    >
                      {!day.empty && (
                        <>
                          <span className="text-sm font-medium">{day.day}</span>
                          <div className="mt-1">
                            {getStatusIcon(day.status)}
                          </div>
                          {day.check_in_time && (
                            <span className="text-[10px] text-muted-foreground mt-1">
                              {day.check_in_time}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center justify-center gap-6 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} weight="fill" className="text-green-500" />
                  <span>Present</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle size={16} weight="fill" className="text-red-500" />
                  <span>Absent</span>
                </div>
                <div className="flex items-center gap-2">
                  <MinusCircle size={16} weight="fill" className="text-amber-500" />
                  <span>Leave</span>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
