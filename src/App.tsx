/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, FormEvent } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, ListTodo, Filter, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task, FilterType } from './types';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('taskflow_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e?: FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    setTasks([newTask, ...tasks]);
    setInputValue('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'active': return tasks.filter(t => !t.completed);
      case 'completed': return tasks.filter(t => t.completed);
      default: return tasks;
    }
  }, [tasks, filter]);

  const stats = {
    total: tasks.length,
    active: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length,
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <header className="mb-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="bg-slate-900 p-2 rounded-xl">
              <ListTodo className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">TaskFlow</h1>
          </div>
          <p className="text-slate-500 text-sm">Organize your day, one task at a time.</p>
        </header>

        {/* Input Section */}
        <form onSubmit={addTask} className="relative mb-8">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="What needs to be done?"
            className="w-full bg-white border-none rounded-2xl py-4 pl-6 pr-14 text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-slate-900 card-shadow transition-all outline-none"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="absolute right-2 top-2 bottom-2 px-4 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
        </form>

        {/* Stats & Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 px-2">
          <div className="flex items-center gap-4 text-xs font-medium text-slate-500 uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <Circle className="w-3 h-3 fill-slate-200 text-slate-200" /> {stats.active} Active
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-slate-400" /> {stats.completed} Done
            </span>
          </div>

          <div className="flex bg-white p-1 rounded-xl card-shadow">
            {(['all', 'active', 'completed'] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                  filter === f 
                    ? 'bg-slate-900 text-white shadow-sm' 
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Task List */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="group flex items-center gap-4 bg-white p-4 rounded-2xl card-shadow hover:ring-1 hover:ring-slate-200 transition-all"
                >
                  <button
                    onClick={() => toggleTask(task.id)}
                    className={`flex-shrink-0 transition-colors ${
                      task.completed ? 'text-emerald-500' : 'text-slate-300 group-hover:text-slate-400'
                    }`}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      <Circle className="w-6 h-6" />
                    )}
                  </button>
                  
                  <div className="flex-grow min-w-0">
                    <p className={`text-sm font-medium truncate transition-all ${
                      task.completed ? 'text-slate-400 line-through' : 'text-slate-700'
                    }`}>
                      {task.text}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span className="text-[10px] text-slate-400 uppercase tracking-tight">
                        {new Date(task.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <div className="bg-white w-16 h-16 rounded-2xl card-shadow flex items-center justify-center mx-auto mb-4">
                  <Filter className="w-8 h-8 text-slate-200" />
                </div>
                <p className="text-slate-400 text-sm font-medium">
                  {filter === 'all' 
                    ? "No tasks yet. Start by adding one above!" 
                    : `No ${filter} tasks found.`}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Info */}
        {tasks.length > 0 && (
          <footer className="mt-12 text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-medium">
              TaskFlow Utility &bull; Local Storage Active
            </p>
          </footer>
        )}
      </div>
    </div>
  );
}
