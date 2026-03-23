import { useState, useEffect } from 'react';
import { studentDashboardAPI } from '../../lib/api';
import { capitalizeFirst } from '../../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import { Spinner, ForkKnife, Coffee, Sun, Cookie, Moon, Info } from '@phosphor-icons/react';

const MEAL_ICONS = {
  breakfast: Coffee,
  lunch: Sun,
  snacks: Cookie,
  dinner: Moon,
};

const DAYS_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function StudentMessMenu() {
  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const response = await studentDashboardAPI.getMessMenu();
      setMenuData(response.data);
    } catch (error) {
      console.error('Failed to load menu', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spinner className="animate-spin" size={32} />
      </div>
    );
  }

  const { menu, today } = menuData || { menu: [], today: '' };
  const todayMenu = menu.find(m => m.day.toLowerCase() === today);

  return (
    <div className="space-y-6" data-testid="student-mess-menu-page">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold">Mess Menu</h1>
        <p className="text-muted-foreground">Weekly mess menu - view only</p>
      </div>

      {/* Read-only notice */}
      <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <Info size={20} className="text-blue-600 flex-shrink-0" />
        <p className="text-sm text-blue-800">
          This is a read-only view of the mess menu. Contact the mess manager for any menu-related queries.
        </p>
      </div>

      {/* Today's Menu Highlight */}
      {todayMenu && (
        <Card className="bg-primary/5 border-primary/20" data-testid="today-menu-card">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <ForkKnife size={20} />
              Today's Menu - {capitalizeFirst(today)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['breakfast', 'lunch', 'snacks', 'dinner'].map((meal) => {
                const Icon = MEAL_ICONS[meal];
                return (
                  <div key={meal} className="p-4 bg-background rounded-lg border">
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

      {/* Weekly Menu Table */}
      <Card className="table-container" data-testid="weekly-menu-table">
        <CardHeader>
          <CardTitle className="text-lg">Weekly Menu</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Day</TableHead>
                <TableHead>
                  <div className="flex items-center gap-2">
                    <Coffee size={16} />
                    Breakfast
                  </div>
                </TableHead>
                <TableHead>
                  <div className="flex items-center gap-2">
                    <Sun size={16} />
                    Lunch
                  </div>
                </TableHead>
                <TableHead>
                  <div className="flex items-center gap-2">
                    <Cookie size={16} />
                    Snacks
                  </div>
                </TableHead>
                <TableHead>
                  <div className="flex items-center gap-2">
                    <Moon size={16} />
                    Dinner
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DAYS_ORDER.map((day) => {
                const dayMenu = menu.find(m => m.day.toLowerCase() === day);
                const isToday = day === today;
                
                return (
                  <TableRow 
                    key={day} 
                    className={isToday ? 'bg-primary/5' : ''}
                    data-testid={`menu-row-${day}`}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {capitalizeFirst(day)}
                        {isToday && (
                          <Badge className="badge-success text-xs">Today</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{dayMenu?.breakfast || '-'}</TableCell>
                    <TableCell>{dayMenu?.lunch || '-'}</TableCell>
                    <TableCell>{dayMenu?.snacks || '-'}</TableCell>
                    <TableCell>{dayMenu?.dinner || '-'}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Menu Cards View (Alternative) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" data-testid="menu-cards">
        {DAYS_ORDER.map((day) => {
          const dayMenu = menu.find(m => m.day.toLowerCase() === day);
          const isToday = day === today;
          
          return (
            <Card 
              key={day}
              className={`menu-card ${isToday ? 'ring-2 ring-primary' : ''}`}
            >
              <div className="menu-day-header flex items-center justify-between">
                <span>{capitalizeFirst(day)}</span>
                {isToday && (
                  <Badge className="bg-primary text-primary-foreground text-xs">Today</Badge>
                )}
              </div>
              <div className="menu-content">
                {dayMenu ? (
                  ['breakfast', 'lunch', 'snacks', 'dinner'].map((meal) => {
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
                  })
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No menu available
                  </p>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
