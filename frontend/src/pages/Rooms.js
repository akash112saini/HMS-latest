import { useState, useEffect } from 'react';
import { roomsAPI, buildingsAPI, floorsAPI, studentsAPI } from '../lib/api';
import { formatCurrency } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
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
import { Plus, Door, User, Spinner } from '@phosphor-icons/react';

export default function Rooms() {
  const { isAdmin, hasPermission } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBuilding, setSelectedBuilding] = useState('all');
  const [selectedFloor, setSelectedFloor] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [formData, setFormData] = useState({
    building_id: '',
    floor_id: '',
    room_number: '',
    capacity: '2',
    room_type: 'shared',
    rent_amount: '5000',
  });
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedBuilding && selectedBuilding !== 'all') {
      fetchFloors(selectedBuilding);
    } else {
      setFloors([]);
      setSelectedFloor('all');
    }
  }, [selectedBuilding]);

  const fetchData = async () => {
    try {
      const [roomsRes, buildingsRes, studentsRes] = await Promise.all([
        roomsAPI.getAll(),
        buildingsAPI.getAll(),
        studentsAPI.getAll(),
      ]);
      setRooms(roomsRes.data);
      setBuildings(buildingsRes.data);
      setStudents(studentsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const fetchFloors = async (buildingId) => {
    try {
      const res = await floorsAPI.getAll(buildingId);
      setFloors(res.data);
    } catch (error) {
      console.error('Failed to fetch floors', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.building_id || !formData.floor_id || !formData.room_number) {
      toast.error('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await roomsAPI.create({
        ...formData,
        capacity: parseInt(formData.capacity),
        rent_amount: parseFloat(formData.rent_amount),
      });
      toast.success('Room created successfully');
      setShowAddModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create room');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAllocate = async () => {
    if (!selectedStudentId || !selectedRoom) {
      toast.error('Please select a student');
      return;
    }

    setSubmitting(true);
    try {
      await roomsAPI.allocate(selectedRoom.id, selectedStudentId);
      toast.success('Room allocated successfully');
      setShowAllocateModal(false);
      setSelectedStudentId('');
      setSelectedRoom(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to allocate room');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      building_id: '',
      floor_id: '',
      room_number: '',
      capacity: '2',
      room_type: 'shared',
      rent_amount: '5000',
    });
  };

  const filteredRooms = rooms.filter((room) => {
    if (selectedBuilding !== 'all' && room.building_id !== selectedBuilding) return false;
    if (selectedFloor !== 'all' && room.floor_id !== selectedFloor) return false;
    return true;
  });

  const getBuildingName = (id) => buildings.find((b) => b.id === id)?.name || '-';
  const getFloorName = (id) => floors.find((f) => f.id === id)?.name || floors.find((f) => f.id === id)?.floor_number || '-';

  const getRoomStatus = (room) => {
    if (room.current_occupancy === 0) return 'available';
    if (room.current_occupancy >= room.capacity) return 'occupied';
    return 'partial';
  };

  const unallocatedStudents = students.filter((s) => !s.room_id);

  return (
    <div className="space-y-6" data-testid="rooms-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Rooms</h1>
          <p className="text-muted-foreground">Manage room allocation and occupancy</p>
        </div>
        {hasPermission('manage_rooms') && (
          <Button 
            onClick={() => setShowAddModal(true)}
            className="rounded-full"
            data-testid="add-room-btn"
          >
            <Plus size={18} className="mr-2" />
            Add Room
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <div className="w-64">
              <Label className="mb-2 block">Building</Label>
              <Select value={selectedBuilding} onValueChange={setSelectedBuilding}>
                <SelectTrigger data-testid="filter-building">
                  <SelectValue placeholder="All Buildings" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Buildings</SelectItem>
                  {buildings.map((building) => (
                    <SelectItem key={building.id} value={building.id}>
                      {building.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedBuilding && selectedBuilding !== 'all' && floors.length > 0 && (
              <div className="w-64">
                <Label className="mb-2 block">Floor</Label>
                <Select value={selectedFloor} onValueChange={setSelectedFloor}>
                  <SelectTrigger data-testid="filter-floor">
                    <SelectValue placeholder="All Floors" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Floors</SelectItem>
                    {floors.map((floor) => (
                      <SelectItem key={floor.id} value={floor.id}>
                        {floor.name || `Floor ${floor.floor_number}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Room Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="stat-card">
          <CardContent className="p-0">
            <p className="label-overline">Available</p>
            <p className="text-2xl font-bold text-green-600 mt-1">
              {filteredRooms.filter((r) => getRoomStatus(r) === 'available').length}
            </p>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-0">
            <p className="label-overline">Partially Occupied</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {filteredRooms.filter((r) => getRoomStatus(r) === 'partial').length}
            </p>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-0">
            <p className="label-overline">Full</p>
            <p className="text-2xl font-bold text-red-600 mt-1">
              {filteredRooms.filter((r) => getRoomStatus(r) === 'occupied').length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Room Grid */}
      <Card data-testid="rooms-grid">
        <CardHeader>
          <CardTitle className="font-heading">Room Occupancy</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Spinner className="animate-spin" size={24} />
            </div>
          ) : filteredRooms.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No rooms found. {hasPermission('manage_rooms') && 'Click "Add Room" to create one.'}
            </div>
          ) : (
            <div className="room-grid">
              {filteredRooms.map((room) => {
                const status = getRoomStatus(room);
                return (
                  <div
                    key={room.id}
                    className={`room-cell ${status}`}
                    onClick={() => {
                      if (hasPermission('allocate_rooms') && status !== 'occupied') {
                        setSelectedRoom(room);
                        setShowAllocateModal(true);
                      }
                    }}
                    data-testid={`room-${room.room_number}`}
                  >
                    <Door size={24} weight="duotone" />
                    <span className="font-semibold">{room.room_number}</span>
                    <span className="text-xs text-muted-foreground">
                      {room.current_occupancy}/{room.capacity}
                    </span>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${
                        status === 'available' ? 'badge-success' :
                        status === 'partial' ? 'badge-warning' : 'badge-danger'
                      }`}
                    >
                      {formatCurrency(room.rent_amount)}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex items-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-100 border border-green-300" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-amber-100 border border-amber-300" />
          <span>Partially Occupied</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-red-100 border border-red-300" />
          <span>Full</span>
        </div>
      </div>

      {/* Add Room Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Add New Room</DialogTitle>
            <DialogDescription>Create a new room in the hostel</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Building *</Label>
              <Select 
                value={formData.building_id} 
                onValueChange={(value) => {
                  setFormData((prev) => ({ ...prev, building_id: value, floor_id: '' }));
                  fetchFloors(value);
                }}
              >
                <SelectTrigger data-testid="select-building">
                  <SelectValue placeholder="Select Building" />
                </SelectTrigger>
                <SelectContent>
                  {buildings.map((building) => (
                    <SelectItem key={building.id} value={building.id}>
                      {building.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Floor *</Label>
              <Select 
                value={formData.floor_id} 
                onValueChange={(value) => setFormData((prev) => ({ ...prev, floor_id: value }))}
                disabled={!formData.building_id}
              >
                <SelectTrigger data-testid="select-floor">
                  <SelectValue placeholder="Select Floor" />
                </SelectTrigger>
                <SelectContent>
                  {floors.map((floor) => (
                    <SelectItem key={floor.id} value={floor.id}>
                      {floor.name || `Floor ${floor.floor_number}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="room_number">Room Number *</Label>
                <Input
                  id="room_number"
                  name="room_number"
                  value={formData.room_number}
                  onChange={handleInputChange}
                  placeholder="e.g. 101"
                  data-testid="input-room-number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="capacity">Capacity</Label>
                <Input
                  id="capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  data-testid="input-capacity"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Room Type</Label>
                <Select 
                  value={formData.room_type} 
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, room_type: value }))}
                >
                  <SelectTrigger data-testid="select-room-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="shared">Shared</SelectItem>
                    <SelectItem value="dormitory">Dormitory</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rent_amount">Rent (₹)</Label>
                <Input
                  id="rent_amount"
                  name="rent_amount"
                  type="number"
                  min="0"
                  value={formData.rent_amount}
                  onChange={handleInputChange}
                  data-testid="input-rent"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} data-testid="submit-room">
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                Create Room
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Allocate Room Modal */}
      <Dialog open={showAllocateModal} onOpenChange={setShowAllocateModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Allocate Room</DialogTitle>
            <DialogDescription>
              Allocate Room {selectedRoom?.room_number} to a student
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <Door size={24} />
                <div>
                  <p className="font-medium">Room {selectedRoom?.room_number}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedRoom?.current_occupancy}/{selectedRoom?.capacity} occupied • {formatCurrency(selectedRoom?.rent_amount || 0)}/month
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Select Student</Label>
              <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
                <SelectTrigger data-testid="select-student">
                  <SelectValue placeholder="Choose a student" />
                </SelectTrigger>
                <SelectContent>
                  {unallocatedStudents.length === 0 ? (
                    <SelectItem value="none" disabled>No unallocated students</SelectItem>
                  ) : (
                    unallocatedStudents.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        <div className="flex items-center gap-2">
                          <User size={16} />
                          {student.name} ({student.email})
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAllocateModal(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleAllocate} 
                disabled={submitting || !selectedStudentId}
                data-testid="confirm-allocate"
              >
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                Allocate Room
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
