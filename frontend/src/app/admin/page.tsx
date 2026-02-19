'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { todoAPI } from '@/lib/todoAPI';
import { AuthGuard } from '@/components/auth-guard';
import { Navbar } from '@/components/navbar';
import { Users, CheckCircle, AlertCircle, BarChart3 } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';

interface AdminStats {
  total_users: number;
  total_tasks: number;
  tasks_by_priority: {
    low: number;
    medium: number;
    high: number;
  };
  tasks_by_status: {
    pending: number;
    completed: number;
  };
  recent_task_activity: {
    date: string;
    count: number;
  }[];
}

export default function AdminDashboardPage() {
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    try {
      const data = await todoAPI.getAdminStats();
      setAdminStats(data);
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AuthGuard requireAdmin>
        <div className="min-h-screen">
          <Navbar />
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600 dark:text-gray-300">Loading admin data...</div>
          </div>
        </div>
      </AuthGuard>
    );
  }

  if (!adminStats) {
    return (
      <AuthGuard requireAdmin>
        <div className="min-h-screen">
          <Navbar />
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600 dark:text-gray-300">Failed to load admin data</div>
          </div>
        </div>
      </AuthGuard>
    );
  }

  const statusChartData = [
    { name: 'Completed', value: adminStats.tasks_by_status.completed },
    { name: 'Pending', value: adminStats.tasks_by_status.pending },
  ];

  const priorityChartData = [
    { name: 'Low', value: adminStats.tasks_by_priority.low },
    { name: 'Medium', value: adminStats.tasks_by_priority.medium },
    { name: 'High', value: adminStats.tasks_by_priority.high },
  ];

  const COLORS = ['#55a868', '#4c72b0'];

  return (
    <AuthGuard requireAdmin>
      <div className="min-h-screen bg-[#FDFBF7] dark:bg-[#1a1a1a]">
        <Navbar />
        
        <main className="container mx-auto px-4 py-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-[#4F6F52] dark:text-[#86A789]">Admin Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Overview of all users and tasks in the system
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                    <Users className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-600">{adminStats.total_users}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Users</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#86A789]/10 rounded-lg">
                    <BarChart3 className="w-5 h-5 text-[#4F6F52]" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-[#4F6F52]">{adminStats.total_tasks}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Tasks</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">{adminStats.tasks_by_status.completed}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-600">{adminStats.tasks_by_status.pending}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Pending</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pie Chart - Task Status */}
            <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
              <CardHeader>
                <CardTitle className="text-[#4F6F52]">Task Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {statusChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Bar Chart - Task Priority */}
            <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
              <CardHeader>
                <CardTitle className="text-[#4F6F52]">Tasks by Priority</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={priorityChartData}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" name="Task Count" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Line Chart - Recent Task Activity */}
            <Card className="border-[#D2E3C8] bg-white dark:bg-[#1a1a1a] dark:border-[#D2E3C8] shadow-sm">
              <CardHeader>
                <CardTitle className="text-[#4F6F52]">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={adminStats.recent_task_activity}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="count"
                        name="Tasks Created"
                        stroke="#8884d8"
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}