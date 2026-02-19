'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { todoAPI } from '@/lib/todoAPI';
import { Todo, Tag } from '@/types/todo';
import { AuthGuard } from '@/components/auth-guard';
import { Navbar } from '@/components/navbar';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';
import { 
  Search, 
  Plus, 
  Calendar, 
  Filter, 
  Clock, 
  CheckCircle2, 
  Circle,
  AlertCircle,
  Tag as TagIcon,
  Trash2,
  Edit3,
  ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Helper function to format date
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Helper function to check if due date is overdue
const isOverdue = (dueDate: string) => {
  return new Date(dueDate) < new Date();
};

// Helper function to format due date display
const formatDueDate = (dueDate: string) => {
  const date = new Date(dueDate);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return { text: `${Math.abs(diffDays)}d overdue`, overdue: true };
  } else if (diffDays === 0) {
    return { text: 'Due today', overdue: true };
  } else if (diffDays === 1) {
    return { text: 'Due tomorrow', overdue: false };
  } else if (diffDays <= 7) {
    return { text: `Due in ${diffDays}d`, overdue: false };
  } else {
    return { text: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), overdue: false };
  }
};

const PRIORITY_COLORS = {
  low: 'bg-blue-500',
  medium: 'bg-yellow-500',
  high: 'bg-red-500'
};

export default function DashboardPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  // Form states
  const [newTodo, setNewTodo] = useState({
    title: '',
    description: '',
    priority: 'medium',
    due_date: ''
  });
  
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    due_date: ''
  });

  // Calculate statistics
  const stats = useMemo(() => {
    const completedCount = todos.filter(todo => todo.status === 'completed').length;
    const pendingCount = todos.filter(todo => todo.status === 'pending').length;
    const totalTasks = todos.length;
    const completedPercentage = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;
    const overdueCount = todos.filter(todo => 
      todo.status === 'pending' && todo.due_date && isOverdue(todo.due_date)
    ).length;

    return { completedCount, pendingCount, totalTasks, completedPercentage, overdueCount };
  }, [todos]);

  const chartData = [
    { name: 'Completed', value: stats.completedCount },
    { name: 'Pending', value: stats.pendingCount },
  ];

  const COLORS = ['#55a868', '#4c72b0'];

  // Fetch todos on component mount
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const data = await todoAPI.getAll();
      setTodos(data);
    } catch (error) {
      console.error('Error fetching todos:', error);
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  // Filter and search todos
  const filteredTodos = useMemo(() => {
    return todos.filter(todo => {
      const matchesSearch = todo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        todo.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || todo.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || todo.priority === priorityFilter;
      
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [todos, searchQuery, statusFilter, priorityFilter]);

  const handleCreateTodo = async () => {
    if (!newTodo.title.trim()) {
      toast.error('Please enter a task title');
      return;
    }

    try {
      const createdTodo = await todoAPI.create({
        title: newTodo.title,
        description: newTodo.description,
        status: 'pending',
        priority: newTodo.priority as 'low' | 'medium' | 'high',
        due_date: newTodo.due_date || undefined
      });

      setTodos([createdTodo, ...todos]);
      setNewTodo({ title: '', description: '', priority: 'medium', due_date: '' });
      setIsCreateDialogOpen(false);
      toast.success('Task created successfully!');
    } catch (error) {
      console.error('Error creating todo:', error);
      toast.error('Failed to create task');
    }
  };

  const handleToggleTodo = async (id: string) => {
    try {
      const todo = todos.find(t => t.id === id);
      if (!todo) return;

      const newStatus = todo.status === 'completed' ? 'pending' : 'completed';
      const updatedTodo = await todoAPI.update(id, { status: newStatus });

      setTodos(todos.map(todo =>
        todo.id === id ? updatedTodo : todo
      ));
      toast.success('Task updated!');
    } catch (error) {
      console.error('Error toggling todo:', error);
      toast.error('Failed to update task');
    }
  };

  const handleDeleteTodo = async (id: string) => {
    try {
      await todoAPI.delete(id);
      setTodos(todos.filter(todo => todo.id !== id));
      toast.success('Task deleted!');
    } catch (error) {
      console.error('Error deleting todo:', error);
      toast.error('Failed to delete task');
    }
  };

  const handleEditSubmit = async () => {
    if (!editingTodo) return;

    try {
      const updatedTodo = await todoAPI.update(editingTodo.id, {
        title: editForm.title,
        description: editForm.description,
        priority: editForm.priority as 'low' | 'medium' | 'high',
        due_date: editForm.due_date || undefined
      });

      setTodos(todos.map(todo =>
        todo.id === editingTodo.id ? updatedTodo : todo
      ));
      setEditingTodo(null);
      toast.success('Task updated successfully!');
    } catch (error) {
      console.error('Error updating todo:', error);
      toast.error('Failed to update task');
    }
  };

  const openEditDialog = (todo: Todo) => {
    setEditingTodo(todo);
    setEditForm({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority || 'medium',
      due_date: todo.due_date || ''
    });
  };

  if (loading) {
    return (
      <AuthGuard>
        <div className="min-h-screen">
          <Navbar />
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600 dark:text-gray-300">Loading tasks...</div>
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#FDFBF7] dark:bg-[#1a1a1a]">
        <Navbar />
        
        <main className="container mx-auto px-4 py-6 space-y-6">
          {/* Welcome Section */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-[#4F6F52] dark:text-[#86A789]">My Tasks</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                You have {stats.pendingCount} pending and {stats.completedCount} completed tasks
              </p>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#4F6F52] hover:bg-[#4F6F52]/90 gap-2">
                  <Plus className="w-4 h-4" />
                  New Task
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-[#4F6F52]">Create New Task</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Task Title *</Label>
                    <Input
                      id="title"
                      value={newTodo.title}
                      onChange={(e) => setNewTodo({...newTodo, title: e.target.value})}
                      placeholder="Enter task title..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={newTodo.description}
                      onChange={(e) => setNewTodo({...newTodo, description: e.target.value})}
                      placeholder="Enter description..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="priority">Priority</Label>
                      <Select value={newTodo.priority} onValueChange={(value) => setNewTodo({...newTodo, priority: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="due_date">Due Date</Label>
                      <Input
                        id="due_date"
                        type="datetime-local"
                        value={newTodo.due_date}
                        onChange={(e) => setNewTodo({...newTodo, due_date: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button className="bg-[#4F6F52] hover:bg-[#4F6F52]/90" onClick={handleCreateTodo}>
                    Create Task
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#86A789]/10 rounded-lg">
                    <Clock className="w-5 h-5 text-[#4F6F52]" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-[#4F6F52]">{stats.totalTasks}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Tasks</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                    <Circle className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{stats.pendingCount}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Active</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">{stats.completedPercentage}%</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-600">{stats.overdueCount}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Overdue</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search and Filters */}
          <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2">
                  <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                    <SelectTrigger className="w-[150px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as any)}>
                    <SelectTrigger className="w-[150px]">
                      <ChevronDown className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Task List */}
            <div className="lg:col-span-2">
              <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
                <CardHeader>
                  <CardTitle className="text-[#4F6F52]">Tasks ({filteredTodos.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  {filteredTodos.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="text-gray-400 mb-2">
                        {searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' 
                          ? 'No tasks match your filters' 
                          : 'No tasks yet. Create one to get started!'}
                      </div>
                      {!searchQuery && statusFilter === 'all' && priorityFilter === 'all' && (
                        <Button 
                          variant="outline" 
                          onClick={() => setIsCreateDialogOpen(true)}
                          className="mt-4"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Create Task
                        </Button>
                      )}
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {filteredTodos.map((todo) => {
                        const dueDateInfo = todo.due_date ? formatDueDate(todo.due_date) : null;
                        return (
                          <li
                            key={todo.id}
                            className={cn(
                              "flex flex-col p-4 rounded-lg border transition-all duration-200",
                              todo.status === 'completed'
                                ? 'bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700'
                                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:shadow-md'
                            )}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-3 flex-1">
                                <Checkbox
                                  id={todo.id}
                                  checked={todo.status === 'completed'}
                                  onCheckedChange={() => handleToggleTodo(todo.id)}
                                  className={cn(
                                    "mt-1",
                                    todo.status === 'completed' 
                                      ? 'bg-[#4F6F52] border-[#4F6F52]' 
                                      : 'border-gray-300'
                                  )}
                                />
                                <div className="flex-1">
                                  <label
                                    htmlFor={todo.id}
                                    className={cn(
                                      "font-medium cursor-pointer",
                                      todo.status === 'completed' 
                                        ? 'line-through text-gray-400' 
                                        : 'text-gray-900 dark:text-gray-100'
                                    )}
                                  >
                                    {todo.title}
                                  </label>
                                  {todo.description && (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                      {todo.description}
                                    </p>
                                  )}
                                  <div className="flex flex-wrap items-center gap-2 mt-2">
                                    <Badge
                                      variant={todo.priority === 'high' ? 'destructive' :
                                             todo.priority === 'medium' ? 'secondary' : 'outline'}
                                      className={cn(
                                        "text-xs",
                                        todo.priority === 'high' && 'bg-red-500 hover:bg-red-600',
                                        todo.priority === 'medium' && 'bg-yellow-500 hover:bg-yellow-600 text-white',
                                        todo.priority === 'low' && 'bg-blue-500 hover:bg-blue-600 text-white'
                                      )}
                                    >
                                      {todo.priority ? todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1) : "Medium"}
                                    </Badge>
                                    {dueDateInfo && (
                                      <Badge
                                        variant="outline"
                                        className={cn(
                                          "text-xs gap-1",
                                          dueDateInfo.overdue && 'border-red-500 text-red-500'
                                        )}
                                      >
                                        <Calendar className="w-3 h-3" />
                                        {dueDateInfo.text}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openEditDialog(todo)}
                                  className="h-8 w-8"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteTodo(todo.id)}
                                  className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar - Chart */}
            <div>
              <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
                <CardHeader>
                  <CardTitle className="text-[#4F6F52]">Task Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="text-center p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                      <div className="text-2xl font-bold text-green-600">{stats.completedCount}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                      <div className="text-2xl font-bold text-blue-600">{stats.pendingCount}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Pending</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        {/* Edit Dialog */}
        <Dialog open={!!editingTodo} onOpenChange={(open) => !open && setEditingTodo(null)}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-[#4F6F52]">Edit Task</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Task Title</Label>
                <Input
                  id="edit-title"
                  value={editForm.title}
                  onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <Input
                  id="edit-description"
                  value={editForm.description}
                  onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-priority">Priority</Label>
                  <Select value={editForm.priority} onValueChange={(value) => setEditForm({...editForm, priority: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-due-date">Due Date</Label>
                  <Input
                    id="edit-due-date"
                    type="datetime-local"
                    value={editForm.due_date}
                    onChange={(e) => setEditForm({...editForm, due_date: e.target.value})}
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setEditingTodo(null)}>
                Cancel
              </Button>
              <Button className="bg-[#4F6F52] hover:bg-[#4F6F52]/90" onClick={handleEditSubmit}>
                Update Task
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AuthGuard>
  );
}
