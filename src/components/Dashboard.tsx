import { useState, useEffect } from 'react';
import { SupabaseClient } from '@supabase/supabase-js';
import { LogOut, Plus, Trash2 } from 'lucide-react';

interface Department {
  id: string;
  name: string;
}

interface Employee {
  id: string;
  name: string;
  email: string;
  department_id: string;
}

interface Task {
  id: string;
  title: string;
  description: string;
  assigned_to: string;
  status: string;
  created_at: string;
  employee?: Employee;
}

interface DashboardProps {
  userRole: 'owner' | 'employee';
  userName: string;
  supabase: SupabaseClient;
  onLogout: () => void;
}

export default function Dashboard({ userRole, userName, supabase, onLogout }: DashboardProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDepartments();
    fetchTasks();
  }, []);

  useEffect(() => {
    if (selectedDept) {
      fetchEmployeesByDepartment(selectedDept);
    } else {
      setEmployees([]);
      setSelectedEmployee('');
    }
  }, [selectedDept]);

  const fetchDepartments = async () => {
    const { data, error } = await supabase.from('departments').select('*').order('name');
    if (error) console.error('Error fetching departments:', error);
    else setDepartments(data || []);
    setLoading(false);
  };

  const fetchEmployeesByDepartment = async (deptId: string) => {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('department_id', deptId)
      .order('name');
    if (error) console.error('Error fetching employees:', error);
    else setEmployees(data || []);
  };

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        employees:assigned_to (id, name, email)
      `)
      .order('created_at', { ascending: false });

    if (error) console.error('Error fetching tasks:', error);
    else {
      const tasksWithEmployee = data?.map(task => ({
        ...task,
        employee: task.employees
      })) || [];
      setTasks(tasksWithEmployee);
    }
  };

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee || !taskTitle.trim()) {
      alert('Please select an employee and enter a task title');
      return;
    }

    const { error } = await supabase.from('tasks').insert({
      title: taskTitle,
      description: taskDescription,
      assigned_to: selectedEmployee,
      status: 'pending'
    });

    if (error) {
      console.error('Error assigning task:', error);
      alert('Failed to assign task');
    } else {
      setTaskTitle('');
      setTaskDescription('');
      setSelectedEmployee('');
      setSelectedDept('');
      fetchTasks();
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, newStatus: string) => {
    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', taskId);

    if (error) console.error('Error updating task:', error);
    else fetchTasks();
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) console.error('Error deleting task:', error);
    else fetchTasks();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-2">
              {userRole === 'owner' ? 'Owner - Manage Tasks' : `${userName}`}
            </p>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>

        {userRole === 'owner' && (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Plus className="w-6 h-6 text-indigo-600" />
              Assign New Task
            </h2>

            <form onSubmit={handleAssignTask} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Department</label>
                  <select
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Select Department</option>
                    {departments.map(dept => (
                      <option key={dept.id} value={dept.id}>{dept.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Employee</label>
                  <select
                    value={selectedEmployee}
                    onChange={(e) => setSelectedEmployee(e.target.value)}
                    disabled={!selectedDept}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">Select Employee</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Task Title</label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Enter task title"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Enter task description (optional)"
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
              >
                Assign Task
              </button>
            </form>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {userRole === 'owner' ? 'All Tasks' : 'My Tasks'}
            </h2>

            {tasks.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No tasks yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {tasks.map(task => (
                  <div key={task.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition duration-200">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                        <p className="text-gray-600 mt-1">{task.description}</p>
                      </div>
                      {userRole === 'owner' && (
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="text-red-600 hover:text-red-700 transition duration-200"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>

                    <div className="flex justify-between items-center text-sm text-gray-600">
                      <div className="space-y-1">
                        {task.employee && (
                          <p><span className="font-medium">Assigned to:</span> {task.employee.name}</p>
                        )}
                        <p><span className="font-medium">Created:</span> {new Date(task.created_at).toLocaleDateString()}</p>
                      </div>

                      {userRole === 'employee' && (
                        <div className="flex gap-2">
                          <select
                            value={task.status}
                            onChange={(e) => handleUpdateTaskStatus(task.id, e.target.value)}
                            className={`px-3 py-1 rounded-lg font-medium ${
                              task.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : task.status === 'in_progress'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-green-100 text-green-800'
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                        </div>
                      )}

                      {userRole === 'owner' && (
                        <span className={`px-3 py-1 rounded-lg font-medium ${
                          task.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : task.status === 'in_progress'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
