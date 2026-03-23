import { useState, useEffect } from 'react';
import { studentsAPI, roomsAPI } from '../lib/api';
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
import { Plus, MagnifyingGlass, Pencil, Trash, Eye, Spinner } from '@phosphor-icons/react';

export default function Students() {
  const { isAdmin } = useAuth();
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    parent_name: '',
    parent_mobile: '',
    address: '',
    aadhar_number: '',
    college_id: '',
    room_id: '',
    admission_date: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, roomsRes] = await Promise.all([
        studentsAPI.getAll(),
        roomsAPI.getAll(),
      ]);
      setStudents(studentsRes.data);
      setRooms(roomsRes.data);
    } catch (error) {
      toast.error('Failed to fetch students');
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
    if (!formData.name || !formData.email || !formData.mobile || !formData.parent_name || !formData.parent_mobile || !formData.address) {
      toast.error('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      if (selectedStudent) {
        await studentsAPI.update(selectedStudent.id, formData);
        toast.success('Student updated successfully');
      } else {
        const response = await studentsAPI.create(formData);
        toast.success(response.data.message);
        // Show credentials in a notification
        if (response.data.credentials) {
          toast.info(`Credentials: ${response.data.credentials.email} / ${response.data.credentials.password}`, {
            duration: 10000,
          });
        }
      }
      setShowAddModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (student) => {
    setSelectedStudent(student);
    setFormData({
      name: student.name,
      email: student.email,
      mobile: student.mobile,
      parent_name: student.parent_name,
      parent_mobile: student.parent_mobile,
      address: student.address,
      aadhar_number: student.aadhar_number || '',
      college_id: student.college_id || '',
      room_id: student.room_id || '',
      admission_date: student.admission_date || '',
    });
    setShowAddModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    
    try {
      await studentsAPI.delete(id);
      toast.success('Student deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete student');
    }
  };

  const handleView = (student) => {
    setSelectedStudent(student);
    setShowViewModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      mobile: '',
      parent_name: '',
      parent_mobile: '',
      address: '',
      aadhar_number: '',
      college_id: '',
      room_id: '',
      admission_date: '',
    });
    setSelectedStudent(null);
  };

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.mobile.includes(searchQuery)
  );

  const getRoomNumber = (roomId) => {
    const room = rooms.find((r) => r.id === roomId);
    return room ? room.room_number : '-';
  };

  return (
    <div className="space-y-6" data-testid="students-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Students</h1>
          <p className="text-muted-foreground">Manage student registrations</p>
        </div>
        {isAdmin() && (
          <Button 
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="rounded-full"
            data-testid="add-student-btn"
          >
            <Plus size={18} className="mr-2" />
            Add Student
          </Button>
        )}
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <MagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or mobile..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="search-input"
            />
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card className="table-container" data-testid="students-table">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Mobile</TableHead>
              <TableHead>Room</TableHead>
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
            ) : filteredStudents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No students found
                </TableCell>
              </TableRow>
            ) : (
              filteredStudents.map((student) => (
                <TableRow key={student.id} data-testid={`student-row-${student.id}`}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>{student.mobile}</TableCell>
                  <TableCell>{getRoomNumber(student.room_id)}</TableCell>
                  <TableCell>
                    <Badge variant={student.is_active ? 'default' : 'secondary'}>
                      {student.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleView(student)}
                        data-testid={`view-${student.id}`}
                      >
                        <Eye size={18} />
                      </Button>
                      {isAdmin() && (
                        <>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleEdit(student)}
                            data-testid={`edit-${student.id}`}
                          >
                            <Pencil size={18} />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-destructive"
                            onClick={() => handleDelete(student.id)}
                            data-testid={`delete-${student.id}`}
                          >
                            <Trash size={18} />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {selectedStudent ? 'Edit Student' : 'Add New Student'}
            </DialogTitle>
            <DialogDescription>
              {selectedStudent ? 'Update student information' : 'Register a new student. Login credentials will be auto-generated.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="form-grid">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  data-testid="input-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  disabled={!!selectedStudent}
                  data-testid="input-email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mobile">Mobile *</Label>
                <Input
                  id="mobile"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  required
                  data-testid="input-mobile"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="college_id">College ID</Label>
                <Input
                  id="college_id"
                  name="college_id"
                  value={formData.college_id}
                  onChange={handleInputChange}
                  data-testid="input-college-id"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="parent_name">Parent Name *</Label>
                <Input
                  id="parent_name"
                  name="parent_name"
                  value={formData.parent_name}
                  onChange={handleInputChange}
                  required
                  data-testid="input-parent-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="parent_mobile">Parent Mobile *</Label>
                <Input
                  id="parent_mobile"
                  name="parent_mobile"
                  value={formData.parent_mobile}
                  onChange={handleInputChange}
                  required
                  data-testid="input-parent-mobile"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="aadhar_number">Aadhar Number</Label>
                <Input
                  id="aadhar_number"
                  name="aadhar_number"
                  value={formData.aadhar_number}
                  onChange={handleInputChange}
                  data-testid="input-aadhar"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="admission_date">Admission Date</Label>
                <Input
                  id="admission_date"
                  name="admission_date"
                  type="date"
                  value={formData.admission_date}
                  onChange={handleInputChange}
                  data-testid="input-admission-date"
                />
              </div>

              <div className="space-y-2 col-span-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                  data-testid="input-address"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} data-testid="submit-student">
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                {selectedStudent ? 'Update' : 'Register'} Student
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Modal */}
      <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading">Student Details</DialogTitle>
          </DialogHeader>

          {selectedStudent && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="label-overline">Name</p>
                  <p className="font-medium">{selectedStudent.name}</p>
                </div>
                <div>
                  <p className="label-overline">Email</p>
                  <p className="font-medium">{selectedStudent.email}</p>
                </div>
                <div>
                  <p className="label-overline">Mobile</p>
                  <p className="font-medium">{selectedStudent.mobile}</p>
                </div>
                <div>
                  <p className="label-overline">College ID</p>
                  <p className="font-medium">{selectedStudent.college_id || '-'}</p>
                </div>
                <div>
                  <p className="label-overline">Parent Name</p>
                  <p className="font-medium">{selectedStudent.parent_name}</p>
                </div>
                <div>
                  <p className="label-overline">Parent Mobile</p>
                  <p className="font-medium">{selectedStudent.parent_mobile}</p>
                </div>
                <div>
                  <p className="label-overline">Room</p>
                  <p className="font-medium">{getRoomNumber(selectedStudent.room_id)}</p>
                </div>
                <div>
                  <p className="label-overline">Admission Date</p>
                  <p className="font-medium">{formatDate(selectedStudent.admission_date)}</p>
                </div>
                <div className="col-span-2">
                  <p className="label-overline">Address</p>
                  <p className="font-medium">{selectedStudent.address}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
