import { useState, useEffect } from 'react';
import { buildingsAPI, floorsAPI } from '../lib/api';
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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../components/ui/accordion';
import { toast } from 'sonner';
import { Plus, Buildings, Pencil, Trash, Spinner } from '@phosphor-icons/react';

export default function BuildingsPage() {
  const { hasPermission } = useAuth();
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState({});
  const [loading, setLoading] = useState(true);
  const [showBuildingModal, setShowBuildingModal] = useState(false);
  const [showFloorModal, setShowFloorModal] = useState(false);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [buildingForm, setBuildingForm] = useState({
    name: '',
    total_floors: '',
    address: '',
  });
  const [floorForm, setFloorForm] = useState({
    building_id: '',
    floor_number: '',
    name: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const buildingsRes = await buildingsAPI.getAll();
      setBuildings(buildingsRes.data);
      
      // Fetch floors for each building
      const floorsData = {};
      for (const building of buildingsRes.data) {
        const floorsRes = await floorsAPI.getAll(building.id);
        floorsData[building.id] = floorsRes.data;
      }
      setFloors(floorsData);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleBuildingSubmit = async (e) => {
    e.preventDefault();
    if (!buildingForm.name || !buildingForm.total_floors) {
      toast.error('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      if (selectedBuilding) {
        await buildingsAPI.update(selectedBuilding.id, {
          ...buildingForm,
          total_floors: parseInt(buildingForm.total_floors),
        });
        toast.success('Building updated successfully');
      } else {
        await buildingsAPI.create({
          ...buildingForm,
          total_floors: parseInt(buildingForm.total_floors),
        });
        toast.success('Building created successfully');
      }
      setShowBuildingModal(false);
      resetBuildingForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFloorSubmit = async (e) => {
    e.preventDefault();
    if (!floorForm.building_id || !floorForm.floor_number) {
      toast.error('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await floorsAPI.create({
        ...floorForm,
        floor_number: parseInt(floorForm.floor_number),
      });
      toast.success('Floor created successfully');
      setShowFloorModal(false);
      resetFloorForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create floor');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBuilding = async (id) => {
    if (!window.confirm('Are you sure you want to delete this building?')) return;
    
    try {
      await buildingsAPI.delete(id);
      toast.success('Building deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete building');
    }
  };

  const handleEditBuilding = (building) => {
    setSelectedBuilding(building);
    setBuildingForm({
      name: building.name,
      total_floors: building.total_floors.toString(),
      address: building.address || '',
    });
    setShowBuildingModal(true);
  };

  const handleAddFloor = (buildingId) => {
    setFloorForm({
      building_id: buildingId,
      floor_number: '',
      name: '',
    });
    setShowFloorModal(true);
  };

  const resetBuildingForm = () => {
    setBuildingForm({ name: '', total_floors: '', address: '' });
    setSelectedBuilding(null);
  };

  const resetFloorForm = () => {
    setFloorForm({ building_id: '', floor_number: '', name: '' });
  };

  return (
    <div className="space-y-6" data-testid="buildings-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Buildings & Floors</h1>
          <p className="text-muted-foreground">Manage hostel buildings and floor structure</p>
        </div>
        {hasPermission('manage_buildings') && (
          <Button 
            onClick={() => { resetBuildingForm(); setShowBuildingModal(true); }}
            className="rounded-full"
            data-testid="add-building-btn"
          >
            <Plus size={18} className="mr-2" />
            Add Building
          </Button>
        )}
      </div>

      {/* Buildings List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner className="animate-spin" size={32} />
        </div>
      ) : buildings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Buildings size={48} className="mx-auto mb-4 opacity-50" />
            <p>No buildings found. {hasPermission('manage_buildings') && 'Click "Add Building" to create one.'}</p>
          </CardContent>
        </Card>
      ) : (
        <Accordion type="multiple" className="space-y-4" data-testid="buildings-accordion">
          {buildings.map((building) => (
            <AccordionItem 
              key={building.id} 
              value={building.id}
              className="border rounded-lg overflow-hidden"
            >
              <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/50">
                <div className="flex items-center gap-4 text-left">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Buildings size={24} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold">{building.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {building.total_floors} floors • {building.address || 'No address'}
                    </p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                <div className="space-y-4">
                  {/* Building Actions */}
                  {hasPermission('manage_buildings') && (
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditBuilding(building)}
                        data-testid={`edit-building-${building.id}`}
                      >
                        <Pencil size={14} className="mr-2" />
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleAddFloor(building.id)}
                        data-testid={`add-floor-${building.id}`}
                      >
                        <Plus size={14} className="mr-2" />
                        Add Floor
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="text-destructive"
                        onClick={() => handleDeleteBuilding(building.id)}
                        data-testid={`delete-building-${building.id}`}
                      >
                        <Trash size={14} className="mr-2" />
                        Delete
                      </Button>
                    </div>
                  )}

                  {/* Floors Table */}
                  <Card className="table-container">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Floor Number</TableHead>
                          <TableHead>Name</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(floors[building.id] || []).length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={3} className="text-center py-4 text-muted-foreground">
                              No floors added yet
                            </TableCell>
                          </TableRow>
                        ) : (
                          (floors[building.id] || []).map((floor) => (
                            <TableRow key={floor.id}>
                              <TableCell className="font-medium">Floor {floor.floor_number}</TableCell>
                              <TableCell>{floor.name || '-'}</TableCell>
                              <TableCell>
                                <Badge variant="outline">Active</Badge>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </Card>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}

      {/* Add/Edit Building Modal */}
      <Dialog open={showBuildingModal} onOpenChange={setShowBuildingModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {selectedBuilding ? 'Edit Building' : 'Add New Building'}
            </DialogTitle>
            <DialogDescription>
              {selectedBuilding ? 'Update building information' : 'Create a new hostel building'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleBuildingSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="building_name">Building Name *</Label>
              <Input
                id="building_name"
                value={buildingForm.name}
                onChange={(e) => setBuildingForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. Block A - Boys Hostel"
                data-testid="input-building-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="total_floors">Total Floors *</Label>
              <Input
                id="total_floors"
                type="number"
                min="1"
                value={buildingForm.total_floors}
                onChange={(e) => setBuildingForm((prev) => ({ ...prev, total_floors: e.target.value }))}
                placeholder="e.g. 4"
                data-testid="input-total-floors"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="building_address">Address</Label>
              <Input
                id="building_address"
                value={buildingForm.address}
                onChange={(e) => setBuildingForm((prev) => ({ ...prev, address: e.target.value }))}
                placeholder="e.g. North Campus"
                data-testid="input-building-address"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowBuildingModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} data-testid="submit-building">
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                {selectedBuilding ? 'Update' : 'Create'} Building
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Floor Modal */}
      <Dialog open={showFloorModal} onOpenChange={setShowFloorModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Add New Floor</DialogTitle>
            <DialogDescription>Add a floor to the selected building</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFloorSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="floor_number">Floor Number *</Label>
              <Input
                id="floor_number"
                type="number"
                min="0"
                value={floorForm.floor_number}
                onChange={(e) => setFloorForm((prev) => ({ ...prev, floor_number: e.target.value }))}
                placeholder="e.g. 1"
                data-testid="input-floor-number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="floor_name">Floor Name (Optional)</Label>
              <Input
                id="floor_name"
                value={floorForm.name}
                onChange={(e) => setFloorForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. Ground Floor"
                data-testid="input-floor-name"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowFloorModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} data-testid="submit-floor">
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                Add Floor
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
