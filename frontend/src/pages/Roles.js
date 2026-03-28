import { useState, useEffect } from 'react';
import { rolesAPI } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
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
import { toast } from 'sonner';
import { 
  ShieldPlus, 
  PencilSimple, 
  Trash, 
  Spinner,
  ShieldCheck,
  XCircle,
  CheckCircle,
  ArrowLeft
} from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';

const AVAILABLE_PERMISSIONS = [
  { id: 'all', label: 'Full Access (All Permissions)' },
  
  // Students
  { id: 'view_students', label: 'View Students' },
  { id: 'create_students', label: 'Create New Students' },
  { id: 'edit_students', label: 'Edit Student Details' },
  { id: 'delete_students', label: 'Delete Students' },
  
  // Attendance
  { id: 'view_attendance', label: 'View Attendance Records' },
  { id: 'mark_attendance', label: 'Mark/Update Attendance' },
  
  // Finance
  { id: 'view_finance', label: 'View Financial Records' },
  { id: 'manage_fees', label: 'Manage Fee Structure & Bills' },
  { id: 'record_payments', label: 'Record/Approve Payments' },
  
  // Rooms & Facilities
  { id: 'view_rooms', label: 'View Rooms & Facilities' },
  { id: 'manage_rooms', label: 'Manage Rooms' },
  { id: 'allocate_rooms', label: 'Allocate/Deallocate Rooms' },
  { id: 'manage_buildings', label: 'Manage Buildings & Floors' },
  
  // Mess & Food
  { id: 'view_mess', label: 'View Mess Menu' },
  { id: 'manage_mess', label: 'Manage Mess Menu' },
  
  // Staff & Admin
  { id: 'view_staff', label: 'View Staff Directory' },
  { id: 'manage_staff', label: 'Manage Staff Members' },
  { id: 'view_roles', label: 'View Roles & Permissions' },
  { id: 'manage_roles', label: 'Edit Roles & Permissions' },
  
  // Reports
  { id: 'view_reports', label: 'View Reports & Dashboard' },
];

export default function Roles() {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Role Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: []
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await rolesAPI.getRoles();
      setRoles(response.data);
    } catch (error) {
      toast.error('Failed to load roles');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingRole(null);
    setFormData({ name: '', description: '', permissions: [] });
    setShowModal(true);
  };

  const handleOpenEdit = (role) => {
    setEditingRole(role);
    setFormData({ 
      name: role.name, 
      description: role.description || '', 
      permissions: role.permissions || []
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) return toast.error('Role name is required');
    
    setSubmitting(true);
    try {
      if (editingRole) {
        await rolesAPI.updateRole(editingRole.id, formData);
        toast.success('Role updated successfully');
      } else {
        await rolesAPI.createRole(formData);
        toast.success('Role created successfully');
      }
      setShowModal(false);
      fetchRoles();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Operation failed');
    } finally {
      setSubmitting(true);
      // Wait a bit then stop loading
      setTimeout(() => setSubmitting(false), 500);
    }
  };

  const handleDelete = async (role) => {
    if (['admin', 'manager', 'warden', 'student'].includes(role.name.toLowerCase())) {
        toast.error('Cannot delete system roles');
        return;
    }
    if (!window.confirm(`Are you sure you want to delete the role "${role.name}"?`)) return;

    try {
      await rolesAPI.deleteRole(role.id);
      toast.success('Role deleted successfully');
      fetchRoles();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to delete role');
    }
  };

  const togglePermission = (permId) => {
    setFormData(prev => {
        const current = [...prev.permissions];
        if (current.includes(permId)) {
            return { ...prev, permissions: current.filter(id => id !== permId) };
        } else {
            return { ...prev, permissions: [...current, permId] };
        }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/staff')} className="rounded-full">
                <ArrowLeft size={20} />
            </Button>
            <div>
                <h1 className="font-heading text-2xl font-bold">Roles Management</h1>
                <p className="text-muted-foreground">Define custom roles and set granular permissions</p>
            </div>
        </div>
        <Button onClick={handleOpenAdd} className="rounded-full shadow-lg hover:shadow-xl transition-all">
          <ShieldPlus size={18} className="mr-2" />
          Create New Role
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array(3).fill(0).map((_, i) => (
            <Card key={i} className="animate-pulse">
                <CardHeader className="h-24 bg-muted/50" />
                <CardContent className="h-48" />
            </Card>
          ))
        ) : (
          roles.map((role) => (
            <Card key={role.id} className="overflow-hidden border-t-4 border-t-primary/20 hover:border-t-primary transition-all">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl capitalize flex items-center gap-2">
                        <ShieldCheck size={20} className="text-primary" />
                        {role.name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {role.description || 'No description provided.'}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(role)} className="h-8 w-8">
                        <PencilSimple size={16} />
                    </Button>
                    {!['admin', 'manager', 'warden', 'student'].includes(role.name.toLowerCase()) && (
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(role)} className="h-8 w-8 text-destructive">
                            <Trash size={16} />
                        </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Label className="text-xs font-bold uppercase tracking-wider opacity-60">Permissions</Label>
                  <div className="flex flex-wrap gap-1.5">
                    {role.permissions?.length > 0 ? (
                        role.permissions.map(p => (
                            <Badge key={p} variant="secondary" className="text-[10px] font-medium py-0 px-2 h-5">
                                {AVAILABLE_PERMISSIONS.find(ap => ap.id === p)?.label || p}
                            </Badge>
                        ))
                    ) : (
                        <span className="text-xs italic text-muted-foreground">No permissions assigned</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-lg scroll-style">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              {editingRole ? 'Edit Role' : 'Create New Role'}
            </DialogTitle>
            <DialogDescription>
              Define the name, purpose, and access levels for this role.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6 py-2">
            <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Role Name *</Label>
                    <Input
                        id="name"
                        placeholder="e.g. Finance Officer"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="font-medium"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input
                        id="description"
                        placeholder="What is this role responsible for?"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                </div>
            </div>

            <div className="space-y-3">
                <Label className="text-sm font-semibold flex items-center justify-between">
                    Assign Permissions
                    <span className="text-[10px] text-muted-foreground font-normal italic">
                        {formData.permissions.length} selected
                    </span>
                </Label>
                <ScrollArea className="h-[250px] pr-4 border rounded-md p-4 bg-muted/20">
                    <div className="grid grid-cols-1 gap-3">
                        {AVAILABLE_PERMISSIONS.map(perm => (
                            <div 
                                key={perm.id} 
                                onClick={() => togglePermission(perm.id)}
                                className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                                    formData.permissions.includes(perm.id) 
                                    ? 'bg-primary/10 border-primary/30 ring-1 ring-primary/20' 
                                    : 'bg-background hover:bg-muted border-transparent'
                                }`}
                            >
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium">{perm.label}</span>
                                    <span className="text-[10px] text-muted-foreground">Permission Key: {perm.id}</span>
                                </div>
                                {formData.permissions.includes(perm.id) ? (
                                    <CheckCircle size={20} weight="fill" className="text-primary" />
                                ) : (
                                    <div className="w-5 h-5 rounded-full border-2 border-muted" />
                                )}
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </div>

            <DialogFooter className="pt-2 border-t">
              <Button type="button" variant="ghost" onClick={() => setShowModal(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || !formData.name} className="min-w-[120px]">
                {submitting ? <Spinner className="animate-spin mr-2" size={18} /> : (editingRole ? 'Save Changes' : 'Create Role')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
