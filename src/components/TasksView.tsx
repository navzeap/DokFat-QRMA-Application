import React, { useState } from 'react';
import { CheckSquare, Plus, Search, Calendar, User, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { Task } from '../types/qrma';

export const TasksView: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 'task-1',
      title: 'Call Juan Dela Cruz for 30-day QRMA scan follow-up',
      assignedTo: 'Dok Fatima',
      priority: 'High',
      status: 'Pending',
      dueDate: 'May 21, 2026'
    },
    {
      id: 'task-2',
      title: 'Restock Calcium Balance Herbal Extract 500mg capsules',
      assignedTo: 'Nurse Sarah',
      priority: 'High',
      status: 'In Progress',
      dueDate: 'May 20, 2026'
    },
    {
      id: 'task-3',
      title: 'Calibrate QRMA USB probe hand sensor hardware',
      assignedTo: 'Tech Ramon',
      priority: 'Medium',
      status: 'Completed',
      dueDate: 'May 19, 2026'
    },
    {
      id: 'task-4',
      title: 'Prepare monthly clinical audit report for Quezon City branch',
      assignedTo: 'Dok Fatima',
      priority: 'Low',
      status: 'Pending',
      dueDate: 'May 25, 2026'
    }
  ]);

  const [filter, setFilter] = useState('All');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const toggleTaskStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: t.status === 'Completed' ? 'Pending' : 'Completed' } : t))
    );
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: newTaskTitle,
      assignedTo: 'Dok Fatima',
      priority: 'Medium',
      status: 'Pending',
      dueDate: 'May 22, 2026'
    };
    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
    setIsModalOpen(false);
  };

  const filteredTasks = tasks.filter((t) => filter === 'All' || t.status === filter);

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Clinic Operations Tasks</h1>
          <p className="text-slate-500 text-sm mt-0.5">Track practitioner tasks, follow-up calls, inventory orders, and device maintenance.</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add New Task
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-2 text-xs font-semibold">
        {['All', 'Pending', 'In Progress', 'Completed'].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl border transition-all cursor-pointer ${
              filter === st ? 'bg-emerald-800 text-white border-emerald-800' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {st} ({st === 'All' ? tasks.length : tasks.filter((t) => t.status === st).length})
          </button>
        ))}
      </div>

      {/* Task Cards List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100">
        {filteredTasks.map((t) => (
          <div key={t.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleTaskStatus(t.id)}
                className={`w-5 h-5 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                  t.status === 'Completed' ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white hover:border-emerald-500'
                }`}
              >
                {t.status === 'Completed' && <CheckCircle2 className="w-3.5 h-3.5" />}
              </button>

              <div>
                <p className={`font-bold text-sm ${t.status === 'Completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                  {t.title}
                </p>
                <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                  <span>Assigned: <strong className="text-slate-700">{t.assignedTo}</strong></span>
                  <span>•</span>
                  <span>Due: {t.dueDate}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  t.priority === 'High'
                    ? 'bg-rose-100 text-rose-800 border-rose-200'
                    : t.priority === 'Medium'
                    ? 'bg-amber-100 text-amber-800 border-amber-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {t.priority} Priority
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for New Task */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Add New Clinic Task</h3>
            <form onSubmit={handleAddTask} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Task Description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Follow up with patient on scan results..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2 font-semibold">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-800 text-white rounded-xl shadow-xs"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
