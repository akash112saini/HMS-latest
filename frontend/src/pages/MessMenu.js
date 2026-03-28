import { useState, useEffect } from 'react';
import { messMenuAPI } from '../lib/api';
import { capitalizeFirst } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Textarea } from '../components/ui/textarea';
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
import { Pencil, ForkKnife, Coffee, Sun, Cookie, Moon, Spinner } from '@phosphor-icons/react';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const MEAL_ICONS = {
  breakfast: Coffee,
  lunch: Sun,
  snacks: Cookie,
  dinner: Moon,
};

export default function MessMenu() {
  const { hasPermission } = useAuth();
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [formData, setFormData] = useState({
    day: '',
    breakfast: '',
    lunch: '',
    snacks: '',
    dinner: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const res = await messMenuAPI.getAll();
      setMenu(res.data);
    } catch (error) {
      toast.error('Failed to fetch menu');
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
    if (!formData.day || !formData.breakfast || !formData.lunch || !formData.snacks || !formData.dinner) {
      toast.error('Please fill all fields');
      return;
    }

    setSubmitting(true);
    try {
      await messMenuAPI.createOrUpdate(formData);
      toast.success('Menu updated successfully');
      setShowEditModal(false);
      fetchMenu();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update menu');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (dayMenu) => {
    setFormData({
      day: dayMenu.day,
      breakfast: dayMenu.breakfast,
      lunch: dayMenu.lunch,
      snacks: dayMenu.snacks,
      dinner: dayMenu.dinner,
    });
    setShowEditModal(true);
  };

  const handleAddNew = (day) => {
    setFormData({
      day,
      breakfast: '',
      lunch: '',
      snacks: '',
      dinner: '',
    });
    setShowEditModal(true);
  };

  const getMenuForDay = (day) => menu.find((m) => m.day === day);

  const getTodayMenu = () => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    return menu.find((m) => m.day === today);
  };

  const todayMenu = getTodayMenu();

  return (
    <div className="space-y-6" data-testid="mess-menu-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Mess Menu</h1>
          <p className="text-muted-foreground">Weekly mess menu management</p>
        </div>
      </div>

      {/* Today's Menu Highlight */}
      {todayMenu && (
        <Card className="bg-primary/5 border-primary/20" data-testid="today-menu">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <ForkKnife size={20} />
              Today's Menu - {capitalizeFirst(todayMenu.day)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['breakfast', 'lunch', 'snacks', 'dinner'].map((meal) => {
                const Icon = MEAL_ICONS[meal];
                return (
                  <div key={meal} className="p-4 bg-background rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon size={18} className="text-primary" />
                      <span className="label-overline">{meal}</span>
                    </div>
                    <p className="text-sm font-medium">{todayMenu[meal]}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weekly Menu Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" data-testid="weekly-menu-grid">
        {loading ? (
          <div className="col-span-full flex justify-center py-8">
            <Spinner className="animate-spin" size={24} />
          </div>
        ) : (
          DAYS.map((day) => {
            const dayMenu = getMenuForDay(day);
            const isToday = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase() === day;

            return (
              <Card 
                key={day} 
                className={`menu-card ${isToday ? 'ring-2 ring-primary' : ''}`}
                data-testid={`menu-${day}`}
              >
                <div className="menu-day-header flex items-center justify-between">
                  <span>{capitalizeFirst(day)}</span>
                  {isToday && (
                    <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                      Today
                    </span>
                  )}
                </div>
                
                {dayMenu ? (
                  <div className="menu-content">
                    {['breakfast', 'lunch', 'snacks', 'dinner'].map((meal) => {
                      const Icon = MEAL_ICONS[meal];
                      return (
                        <div key={meal} className="menu-item">
                          <div className="flex items-center gap-2">
                            <Icon size={14} className="text-muted-foreground" />
                            <span className="text-xs text-muted-foreground uppercase tracking-wide">
                              {meal}
                            </span>
                          </div>
                          <span className="text-sm">{dayMenu[meal]}</span>
                        </div>
                      );
                    })}
                    
                    {hasPermission('manage_mess') && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="w-full mt-3"
                        onClick={() => handleEdit(dayMenu)}
                        data-testid={`edit-${day}`}
                      >
                        <Pencil size={14} className="mr-2" />
                        Edit Menu
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="menu-content">
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No menu set
                    </p>
                    {hasPermission('manage_mess') && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => handleAddNew(day)}
                        data-testid={`add-${day}`}
                      >
                        Add Menu
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>

      {/* Edit Menu Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {formData.day ? `Edit ${capitalizeFirst(formData.day)} Menu` : 'Add Menu'}
            </DialogTitle>
            <DialogDescription>Update the daily mess menu</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Day</Label>
              <Select 
                value={formData.day} 
                onValueChange={(value) => setFormData((prev) => ({ ...prev, day: value }))}
              >
                <SelectTrigger data-testid="select-day">
                  <SelectValue placeholder="Select Day" />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map((day) => (
                    <SelectItem key={day} value={day}>
                      {capitalizeFirst(day)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="breakfast" className="flex items-center gap-2">
                <Coffee size={14} />
                Breakfast
              </Label>
              <Input
                id="breakfast"
                name="breakfast"
                value={formData.breakfast}
                onChange={handleInputChange}
                placeholder="e.g. Poha, Tea"
                data-testid="input-breakfast"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lunch" className="flex items-center gap-2">
                <Sun size={14} />
                Lunch
              </Label>
              <Input
                id="lunch"
                name="lunch"
                value={formData.lunch}
                onChange={handleInputChange}
                placeholder="e.g. Dal, Rice, Roti"
                data-testid="input-lunch"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="snacks" className="flex items-center gap-2">
                <Cookie size={14} />
                Snacks
              </Label>
              <Input
                id="snacks"
                name="snacks"
                value={formData.snacks}
                onChange={handleInputChange}
                placeholder="e.g. Samosa, Tea"
                data-testid="input-snacks"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dinner" className="flex items-center gap-2">
                <Moon size={14} />
                Dinner
              </Label>
              <Input
                id="dinner"
                name="dinner"
                value={formData.dinner}
                onChange={handleInputChange}
                placeholder="e.g. Paneer Curry, Roti"
                data-testid="input-dinner"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} data-testid="submit-menu">
                {submitting && <Spinner className="animate-spin mr-2" size={18} />}
                Save Menu
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
