import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentDashboardAPI, authAPI, termsAPI } from '../../lib/api';
import { formatCurrency, formatDate } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../components/ui/dialog';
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
  User, 
  Door, 
  CurrencyInr, 
  Lock,
  Phone,
  Envelope,
  MapPin,
  IdentificationCard,
  Buildings,
  Spinner,
  Eye,
  EyeSlash,
  ClipboardText
} from '@phosphor-icons/react';

const TermsContent = () => {
  const [terms, setTerms] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTerms = async () => {
      try {
        const response = await termsAPI.get();
        setTerms(response.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchTerms();
  }, []);

  if (loading) return <Spinner className="animate-spin mx-auto" size={24} />;
  return <div className="whitespace-pre-wrap text-sm leading-relaxed">{terms?.content || 'No terms found.'}</div>;
};

export default function StudentProfile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await studentDashboardAPI.getProfile();
      setProfileData(response.data);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('New password and confirm password do not match');
      return;
    }

    if (passwordForm.new_password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setSubmitting(true);
    try {
      await authAPI.changePassword(passwordForm);
      toast.success('Password changed successfully');
      setShowPasswordModal(false);
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
      updateUser({ force_password_change: false });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to change password');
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

  const { student, room, building, floor, fees, payments, outstanding_balance, total_paid } = profileData || {};

  return (
    <div className="space-y-6" data-testid="student-profile-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">My Profile</h1>
          <p className="text-muted-foreground">View your personal details and account information</p>
        </div>
        <Button 
          onClick={() => setShowPasswordModal(true)}
          variant="outline"
          className="rounded-full"
          data-testid="change-password-btn"
        >
          <Lock size={18} className="mr-2" />
          Change Password
        </Button>
      </div>

      {/* Profile Overview Card */}
      <Card className="overflow-hidden">
        <div className="bg-primary/5 p-6 border-b">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              <User size={40} className="text-primary" />
            </div>
            <div>
              <h2 className="font-heading text-2xl font-bold">{student?.name}</h2>
              <p className="text-muted-foreground">{student?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline">{student?.college_id || 'No ID'}</Badge>
                {room && <Badge className="badge-success">Room {room.room_number}</Badge>}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="details" data-testid="tab-details">Personal Details</TabsTrigger>
          <TabsTrigger value="room" data-testid="tab-room">Room Details</TabsTrigger>
          <TabsTrigger value="payments" data-testid="tab-payments">Payment History</TabsTrigger>
          <TabsTrigger value="terms" data-testid="tab-terms">Terms & Conditions</TabsTrigger>
        </TabsList>

        {/* Personal Details Tab */}
        <TabsContent value="details" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User size={18} />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <Envelope size={18} className="text-muted-foreground" />
                  </div>
                  <div>
                    <p className="label-overline">Email</p>
                    <p className="font-medium">{student?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <Phone size={18} className="text-muted-foreground" />
                  </div>
                  <div>
                    <p className="label-overline">Mobile</p>
                    <p className="font-medium">{student?.mobile}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <MapPin size={18} className="text-muted-foreground" />
                  </div>
                  <div>
                    <p className="label-overline">Address</p>
                    <p className="font-medium">{student?.address}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <IdentificationCard size={18} />
                  Guardian Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <User size={18} className="text-muted-foreground" />
                  </div>
                  <div>
                    <p className="label-overline">Parent/Guardian Name</p>
                    <p className="font-medium">{student?.parent_name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <Phone size={18} className="text-muted-foreground" />
                  </div>
                  <div>
                    <p className="label-overline">Parent Mobile</p>
                    <p className="font-medium">{student?.parent_mobile}</p>
                  </div>
                </div>
                {student?.aadhar_number && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <IdentificationCard size={18} className="text-muted-foreground" />
                    </div>
                    <div>
                      <p className="label-overline">Aadhar Number</p>
                      <p className="font-medium">{student?.aadhar_number}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Room Details Tab */}
        <TabsContent value="room" className="space-y-6">
          {room ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Door size={18} />
                    Room Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-primary/5 rounded-lg text-center">
                    <p className="label-overline">Room Number</p>
                    <p className="text-4xl font-bold text-primary">{room.room_number}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="label-overline">Room Type</p>
                      <p className="font-medium capitalize">{room.room_type}</p>
                    </div>
                    <div>
                      <p className="label-overline">Capacity</p>
                      <p className="font-medium">{room.current_occupancy} / {room.capacity}</p>
                    </div>
                    <div>
                      <p className="label-overline">Monthly Rent</p>
                      <p className="font-medium text-primary">{formatCurrency(room.rent_amount)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Buildings size={18} />
                    Building & Floor
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <Buildings size={18} className="text-muted-foreground" />
                    </div>
                    <div>
                      <p className="label-overline">Building</p>
                      <p className="font-medium">{building?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <MapPin size={18} className="text-muted-foreground" />
                    </div>
                    <div>
                      <p className="label-overline">Floor</p>
                      <p className="font-medium">{floor?.name || `Floor ${floor?.floor_number}`}</p>
                    </div>
                  </div>
                  {building?.address && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <MapPin size={18} className="text-muted-foreground" />
                      </div>
                      <div>
                        <p className="label-overline">Location</p>
                        <p className="font-medium">{building.address}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Door size={48} className="mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No Room Allocated</p>
                <p className="text-muted-foreground">Contact administration for room allocation.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Payment History Tab */}
        <TabsContent value="payments" className="space-y-6">
          {/* Payment Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="stat-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
                    <CurrencyInr size={20} className="text-red-600" />
                  </div>
                  <div>
                    <p className="label-overline">Outstanding</p>
                    <p className="text-xl font-bold text-red-600">{formatCurrency(outstanding_balance || 0)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="stat-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                    <CurrencyInr size={20} className="text-green-600" />
                  </div>
                  <div>
                    <p className="label-overline">Total Paid</p>
                    <p className="text-xl font-bold text-green-600">{formatCurrency(total_paid || 0)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="stat-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <CurrencyInr size={20} className="text-primary" />
                  </div>
                  <div>
                    <p className="label-overline">Total Invoices</p>
                    <p className="text-xl font-bold">{fees?.length || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Fee History Table */}
            <Card className="table-container" data-testid="fees-table">
              <CardHeader>
                <CardTitle className="text-lg">Fee History</CardTitle>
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
                  {fees?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        No fee records found
                      </TableCell>
                    </TableRow>
                  ) : (
                    fees?.map((fee) => (
                      <TableRow key={fee.id}>
                        <TableCell className="font-medium capitalize">{fee.fee_type}</TableCell>
                        <TableCell>{formatCurrency(fee.amount)}</TableCell>
                        <TableCell>{formatDate(fee.due_date)}</TableCell>
                        <TableCell>
                          <Badge className={
                            fee.status === 'paid' ? 'badge-success' :
                            fee.status === 'overdue' ? 'badge-danger' : 'badge-warning'
                          }>
                            {fee.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* Terms & Conditions Tab */}
          <TabsContent value="terms" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <ClipboardText size={18} />
                  Terms & Conditions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <TermsContent />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

      {/* Change Password Modal */}
      <Dialog open={showPasswordModal} onOpenChange={setShowPasswordModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center gap-2">
              <Lock size={20} />
              Change Password
            </DialogTitle>
            <DialogDescription>
              Update your account password
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current_password">Current Password</Label>
              <div className="relative">
                <Input
                  id="current_password"
                  type={showPasswords.current ? 'text' : 'password'}
                  value={passwordForm.current_password}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, current_password: e.target.value }))}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                >
                  {showPasswords.current ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="new_password">New Password</Label>
              <div className="relative">
                <Input
                  id="new_password"
                  type={showPasswords.new ? 'text' : 'password'}
                  value={passwordForm.new_password}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, new_password: e.target.value }))}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                >
                  {showPasswords.new ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm_password">Confirm New Password</Label>
              <div className="relative">
                <Input
                  id="confirm_password"
                  type={showPasswords.confirm ? 'text' : 'password'}
                  value={passwordForm.confirm_password}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, confirm_password: e.target.value }))}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                >
                  {showPasswords.confirm ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowPasswordModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                Change Password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
