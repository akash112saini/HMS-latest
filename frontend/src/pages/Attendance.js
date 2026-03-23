import { useState, useEffect } from 'react';
import { attendanceAPI, studentsAPI } from '../lib/api';
import { formatDate } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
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
import { Plus, Calendar, Users, Check, X, Spinner } from '@phosphor-icons/react';

export default function Attendance() {
  const { isAdmin } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    student_id: '',
    date: new Date().toISOString().split('T')[0],
    check_in_time: '',
    check_out_time: '',
    status: 'present',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [attendanceRes, studentsRes, reportRes] = await Promise.all([
        attendanceAPI.getAll({ date: selectedDate }),
        studentsAPI.getAll(),
        attendanceAPI.getReport(selectedDate),
      ]);
      setAttendance(attendanceRes.data);
      setStudents(studentsRes.data);
      setReport(reportRes.data);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.student_id || !formData.date) {
      toast.error('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await attendanceAPI.create(formData);
      toast.success('Attendance recorded successfully');
      setShowAddModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to record attendance');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      student_id: '',
      date: selectedDate,
      check_in_time: '',
      check_out_time: '',
      status: 'present',
    });
  };

  const getStudentName = (id) => students.find((s) => s.id === id)?.name || '-';

  const getStatusBadge = (status) => {
    switch (status) {
      case 'present':
        return <Badge className="badge-success">Present</Badge>;
      case 'absent':
        return <Badge className="badge-danger">Absent</Badge>;
      case 'leave':
        return <Badge className="badge-warning">On Leave</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6" data-testid="attendance-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Attendance</h1>
          <p className="text-muted-foreground">Track daily attendance records</p>
        </div>
        {isAdmin() && (
          <Button 
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="rounded-full"
            data-testid="mark-attendance-btn"
          >
            <Plus size={18} className="mr-2" />
            Mark Attendance
          </Button>
        )}
      </div>

      {/* Date Filter & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="lg:col-span-1">
          <CardContent className="p-4">
            <Label className="mb-2 block">Select Date</Label>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              data-testid="date-filter"
            />
          </CardContent>
        </Card>

        {report && (
          <>
            <Card className="stat-card">
              <CardContent className="p-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                    <Check size={20} className="text-green-600" />
                  </div>
                  <div>
                    <p className="label-overline">Present</p>
                    <p className="text-xl font-bold text-green-600">{report.present}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
                    <X size={20} className="text-red-600" />
                  </div>
                  <div>
                    <p className="label-overline">Absent</p>
                    <p className="text-xl font-bold text-red-600">{report.absent}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Users size={20} className="text-primary" />
                  </div>
                  <div>
                    <p className="label-overline">Attendance Rate</p>
                    <p className="text-xl font-bold">{report.attendance_percentage}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Attendance Table */}
      <Card className="table-container" data-testid="attendance-table">
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Calendar size={20} />
            Attendance for {formatDate(selectedDate)}
          </CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Check In</TableHead>
              <TableHead>Check Out</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Source</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  <Spinner className="animate-spin mx-auto" size={24} />
                </TableCell>
              </TableRow>
            ) : attendance.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No attendance records for this date
                </TableCell>
              </TableRow>
            ) : (
              attendance.map((record) => (
                <TableRow key={record.id} data-testid={`attendance-row-${record.id}`}>
                  <TableCell className="font-medium">{getStudentName(record.student_id)}</TableCell>
                  <TableCell>{record.check_in_time || '-'}</TableCell>
                  <TableCell>{record.check_out_time || '-'}</TableCell>
                  <TableCell>{getStatusBadge(record.status)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {record.biometric_id ? 'Biometric' : 'Manual'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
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

      {/* Add Attendance Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Mark Attendance</DialogTitle>
            <DialogDescription>Record attendance manually</DialogDescription>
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

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="att_date">Date *</Label>
                <Input
                  id="att_date"
                  name="date"
                  type="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  data-testid="input-date"
                />
              </div>

              <div className="space-y-2">
                <Label>Status *</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, status: value }))}
                >
                  <SelectTrigger data-testid="select-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                    <SelectItem value="leave">On Leave</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="check_in_time">Check In Time</Label>
                <Input
                  id="check_in_time"
                  name="check_in_time"
                  type="time"
                  value={formData.check_in_time}
                  onChange={handleInputChange}
                  data-testid="input-check-in"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="check_out_time">Check Out Time</Label>
                <Input
                  id="check_out_time"
                  name="check_out_time"
                  type="time"
                  value={formData.check_out_time}
                  onChange={handleInputChange}
                  data-testid="input-check-out"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} data-testid="submit-attendance">
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                Record Attendance
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
