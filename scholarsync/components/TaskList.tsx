import React, { useState } from 'react';
import { Task, TaskStatus, Priority, SubTask, CognitiveLoad } from '../types';
import { Plus, Trash2, Check, Circle, Clock, Zap, Loader2, ChevronDown, ChevronUp, ExternalLink, ShieldCheck, Search, Brain, Repeat, Hourglass, Flag, Info, Link } from 'lucide-react';
import { scaffoldTask } from '../services/geminiService';

interface TaskListProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  gradeLevel: string;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, setTasks, gradeLevel }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [scaffoldingTaskId, setScaffoldingTaskId] = useState<string | null>(null);
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());

  // New State for manual additions
  const [addingResourceTo, setAddingResourceTo] = useState<string | null>(null);
  const [newResource, setNewResource] = useState({ title: '', url: '' });
  
  const [isAddingSubtaskTo, setIsAddingSubtaskTo] = useState<string | null>(null);
  const [newManualSubtask, setNewManualSubtask] = useState<{title: string, duration: number, cognitiveLoad: CognitiveLoad}>({
    title: '',
    duration: 15,
    cognitiveLoad: CognitiveLoad.MEDIUM
  });

  const [newTask, setNewTask] = useState<Partial<Task>>({
    title: '',
    subject: '',
    dueDate: new Date().toISOString().split('T')[0],
    priority: Priority.MEDIUM,
    estimatedHours: 1
  });

  const handleAddTask = () => {
    if (!newTask.title || !newTask.subject) return;

    const task: Task = {
      id: crypto.randomUUID(),
      title: newTask.title,
      subject: newTask.subject,
      dueDate: newTask.dueDate || new Date().toISOString().split('T')[0],
      status: TaskStatus.TODO,
      priority: newTask.priority as Priority,
      estimatedHours: newTask.estimatedHours || 1,
      subtasks: []
    };

    setTasks(prev => [...prev, task]);
    setIsAdding(false);
    setNewTask({
      title: '',
      subject: '',
      dueDate: new Date().toISOString().split('T')[0],
      priority: Priority.MEDIUM,
      estimatedHours: 1
    });
  };

  const toggleStatus = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const isCompleted = t.status === TaskStatus.COMPLETED;
        return {
          ...t,
          status: isCompleted ? TaskStatus.TODO : TaskStatus.COMPLETED,
          completedAt: isCompleted ? undefined : new Date().toISOString()
        };
      }
      return t;
    }));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleScaffold = async (task: Task) => {
    if (scaffoldingTaskId) return; // Prevent multiple requests
    setScaffoldingTaskId(task.id);
    
    const newSubtasks = await scaffoldTask(task, gradeLevel);
    
    if (newSubtasks.length > 0) {
      setTasks(prev => prev.map(t => {
        if (t.id === task.id) {
          return { ...t, subtasks: newSubtasks };
        }
        return t;
      }));
      // Auto-expand the task to show new subtasks
      setExpandedTasks(prev => new Set(prev).add(task.id));
    }
    
    setScaffoldingTaskId(null);
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const newSubtasks = t.subtasks?.map(st => 
        st.id === subtaskId ? { 
          ...st, 
          completed: !st.completed,
          completedAt: !st.completed ? new Date().toISOString() : undefined
        } : st
      );
      return { ...t, subtasks: newSubtasks };
    }));
  };

  const incrementRepetitions = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const newSubtasks = t.subtasks?.map(st => {
        if (st.id === subtaskId) {
            const nextReps = st.currentRepetitions + 1;
            // Optional: Auto-complete if reps reached? Let's leave it manual for agency.
            return { ...st, currentRepetitions: nextReps };
        }
        return st;
      });
      return { ...t, subtasks: newSubtasks };
    }));
  };

  const toggleExpand = (taskId: string) => {
    const newExpanded = new Set(expandedTasks);
    if (newExpanded.has(taskId)) {
      newExpanded.delete(taskId);
    } else {
      newExpanded.add(taskId);
    }
    setExpandedTasks(newExpanded);
  };

  const addResource = (taskId: string, subtaskId: string) => {
    if (!newResource.title || !newResource.url) return;
    
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const newSubtasks = t.subtasks?.map(st => {
        if (st.id === subtaskId) {
           const currentResources = st.resources || [];
           return { ...st, resources: [...currentResources, { title: newResource.title, url: newResource.url }] };
        }
        return st;
      });
      return { ...t, subtasks: newSubtasks };
    }));
    
    setAddingResourceTo(null);
    setNewResource({ title: '', url: '' });
  };

  const addManualSubtask = (taskId: string) => {
    if (!newManualSubtask.title) return;
    
    const newSub: SubTask = {
       id: crypto.randomUUID(),
       title: newManualSubtask.title,
       completed: false,
       cognitiveLoad: newManualSubtask.cognitiveLoad,
       duration: newManualSubtask.duration,
       requiredRepetitions: 1,
       currentRepetitions: 0,
       resources: []
    };

    setTasks(prev => prev.map(t => {
        if (t.id !== taskId) return t;
        const currentSubtasks = t.subtasks || [];
        return { ...t, subtasks: [...currentSubtasks, newSub] };
    }));
    
    setIsAddingSubtaskTo(null);
    setNewManualSubtask({ title: '', duration: 15, cognitiveLoad: CognitiveLoad.MEDIUM });
  };

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case Priority.HIGH: return 'bg-red-100 text-red-700 border-red-200';
      case Priority.MEDIUM: return 'bg-amber-100 text-amber-700 border-amber-200';
      case Priority.LOW: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getCognitiveLoadColor = (load: CognitiveLoad) => {
    switch (load) {
      case CognitiveLoad.HIGH: return 'text-red-600 bg-red-50 border-red-100';
      case CognitiveLoad.MEDIUM: return 'text-amber-600 bg-amber-50 border-amber-100';
      case CognitiveLoad.LOW: return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      default: return 'text-slate-600 bg-slate-50';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h3 className="text-xl font-bold text-slate-800">My Assignments</h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium"
        >
          <Plus size={18} />
          New Task
        </button>
      </div>

      {isAdding && (
        <div className="p-6 bg-slate-50 border-b border-slate-100 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input 
              type="text" 
              placeholder="Task Title (e.g. Calculus HW)" 
              className="p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={newTask.title}
              onChange={e => setNewTask({...newTask, title: e.target.value})}
            />
            <input 
              type="text" 
              placeholder="Subject (e.g. Math)" 
              className="p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={newTask.subject}
              onChange={e => setNewTask({...newTask, subject: e.target.value})}
            />
            <input 
              type="date" 
              className="p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={newTask.dueDate}
              onChange={e => setNewTask({...newTask, dueDate: e.target.value})}
            />
            <select 
              className="p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={newTask.priority}
              onChange={e => setNewTask({...newTask, priority: e.target.value as Priority})}
            >
              <option value={Priority.LOW}>Low Priority</option>
              <option value={Priority.MEDIUM}>Medium Priority</option>
              <option value={Priority.HIGH}>High Priority</option>
            </select>
          </div>
          <div className="flex justify-end gap-3">
             <button 
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium"
            >
              Cancel
            </button>
            <button 
              onClick={handleAddTask}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
            >
              Add Task
            </button>
          </div>
        </div>
      )}

      <div className="divide-y divide-slate-100">
        {tasks.length === 0 && (
          <div className="p-12 text-center text-slate-400">
            No tasks yet. Add one to get started!
          </div>
        )}
        {tasks.map(task => {
          const hasSubtasks = task.subtasks && task.subtasks.length > 0;
          const isExpanded = expandedTasks.has(task.id);
          const isScaffolding = scaffoldingTaskId === task.id;
          
          // Overdue Check
          const today = new Date().toISOString().split('T')[0];
          const isOverdue = task.dueDate < today && task.status !== TaskStatus.COMPLETED;

          return (
            <div key={task.id} className="group hover:bg-slate-50 transition-colors">
              <div className="p-4 flex items-center gap-4">
                <button 
                  onClick={() => toggleStatus(task.id)}
                  className={`p-2 rounded-full transition-colors ${task.status === TaskStatus.COMPLETED ? 'text-emerald-500 bg-emerald-50' : 'text-slate-300 hover:text-indigo-500'}`}
                >
                  {task.status === TaskStatus.COMPLETED ? <Check size={20} /> : <Circle size={20} />}
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded border ${getPriorityColor(task.priority)} font-medium`}>
                      {task.priority}
                    </span>
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">{task.subject}</span>
                    
                    {/* Overdue Indicator */}
                    {isOverdue && (
                       <div className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100">
                          <Flag size={10} fill="currentColor" />
                          <span>OVERDUE</span>
                       </div>
                    )}
                  </div>
                  <h4 className={`font-semibold text-slate-800 truncate ${task.status === TaskStatus.COMPLETED ? 'line-through text-slate-400' : ''}`}>
                    {task.title}
                  </h4>
                  {hasSubtasks && (
                    <button 
                      onClick={() => toggleExpand(task.id)}
                      className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1 mt-1"
                    >
                      {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      {task.subtasks!.filter(st => st.completed).length}/{task.subtasks!.length} steps completed
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 md:gap-6">
                  {/* Scaffolding Button */}
                  {!hasSubtasks && task.status !== TaskStatus.COMPLETED && (
                    <button 
                      onClick={() => handleScaffold(task)}
                      disabled={isScaffolding}
                      className={`p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium ${isScaffolding ? 'text-indigo-400 bg-indigo-50' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
                      title="AI Breakdown: Break this task into smaller steps"
                    >
                      {isScaffolding ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
                      <span className="hidden md:inline">{isScaffolding ? 'Striving for success...' : 'Break Down'}</span>
                    </button>
                  )}

                  <div className="hidden md:flex items-center gap-2 text-slate-500 text-sm">
                    <Clock size={16} />
                    <span>{new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  </div>
                  
                  <button 
                    onClick={() => deleteTask(task.id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              {/* Subtasks Section */}
              {(hasSubtasks || isAddingSubtaskTo === task.id) && isExpanded && (
                <div className="bg-indigo-50/30 px-4 py-4 border-t border-dashed border-indigo-100 ml-12 rounded-bl-xl">
                  
                  {/* Prominent Details Section */}
                  <div className="grid grid-cols-2 gap-4 mb-4 bg-white p-3 rounded-lg border border-indigo-100/50 shadow-sm">
                       <div>
                           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Subject</span>
                           <span className="text-sm font-bold text-slate-800">{task.subject}</span>
                       </div>
                       <div>
                           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Estimated Time</span>
                           <span className="text-sm font-bold text-slate-800 flex items-center gap-1">
                              <Clock size={14} className="text-slate-400"/>
                              {task.estimatedHours} Hours
                           </span>
                       </div>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                      <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wide flex items-center gap-2">
                        <Brain size={14} /> Neuroscience-Based Plan ({gradeLevel})
                      </p>
                      <div className="group relative">
                        <Info size={14} className="text-indigo-300 hover:text-indigo-500 cursor-help transition-colors" />
                        <div className="absolute bottom-full left-0 mb-2 w-72 p-4 bg-slate-800 text-white text-xs rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none">
                            <div className="absolute -bottom-1 left-3 w-2 h-2 bg-slate-800 rotate-45"></div>
                            <p className="font-bold text-sm mb-2 text-indigo-200">What is Cognitive Load?</p>
                            <p className="mb-2 leading-relaxed">
                            It measures the mental effort required, calculated based on your <strong>Grade Level</strong>, task <strong>Complexity</strong>, and <strong>Time</strong>.
                            </p>
                            <ul className="space-y-1 mt-2 text-slate-300 list-disc pl-3">
                            <li><strong>Low:</strong> Simple, routine tasks.</li>
                            <li><strong>Medium:</strong> Standard difficulty.</li>
                            <li><strong>High:</strong> Complex, requires deep focus.</li>
                            </ul>
                        </div>
                      </div>
                  </div>

                  <div className="space-y-4">
                    {task.subtasks?.map(subtask => {
                      const isMastered = subtask.currentRepetitions >= subtask.requiredRepetitions;
                      
                      return (
                        <div key={subtask.id} className="flex flex-col gap-2 bg-white/60 p-3 rounded-lg border border-indigo-50/50">
                          <div className="flex items-start gap-3">
                            <button 
                                onClick={() => toggleSubtask(task.id, subtask.id)}
                                className={`mt-0.5 min-w-[16px] h-4 w-4 rounded border flex items-center justify-center transition-colors ${subtask.completed ? 'bg-indigo-500 border-indigo-500 text-white' : 'bg-white border-indigo-200 hover:border-indigo-400'}`}
                            >
                              {subtask.completed && <Check size={10} strokeWidth={3} />}
                            </button>
                            <div className="flex-1">
                                <span className={`text-sm font-medium block ${subtask.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                  {subtask.title}
                                </span>
                                
                                {/* Neuroscience Metrics */}
                                <div className="flex flex-wrap items-center gap-3 mt-2">
                                    <div className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border font-medium ${getCognitiveLoadColor(subtask.cognitiveLoad)}`}>
                                        <Brain size={10} />
                                        <span>Load: {subtask.cognitiveLoad}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                        <Hourglass size={10} />
                                        <span>{subtask.duration} min</span>
                                    </div>
                                    <button 
                                      onClick={() => incrementRepetitions(task.id, subtask.id)}
                                      className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border transition-colors hover:brightness-95 ${
                                        isMastered ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-indigo-100 text-indigo-700 border-indigo-200'
                                      }`}
                                      title="Click to log a repetition"
                                    >
                                        <Repeat size={10} />
                                        <span>Mastery: {subtask.currentRepetitions}/{subtask.requiredRepetitions}</span>
                                    </button>
                                </div>
                            </div>
                          </div>
                          
                          {/* Resources Section */}
                          <div className="ml-7 mt-1">
                            {/* Existing Resources */}
                            {subtask.resources && subtask.resources.length > 0 && (
                              <div className="flex flex-wrap gap-2 mb-2">
                                {subtask.resources.map((resource, i) => (
                                  <div key={i} className="flex items-center gap-1">
                                      <a 
                                        href={resource.url} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 bg-white hover:bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-md transition-colors shadow-sm group/link"
                                      >
                                        <ShieldCheck size={12} className="text-emerald-500" />
                                        <span className="font-medium truncate max-w-[200px]">{resource.title}</span>
                                        <ExternalLink size={10} className="opacity-50 group-hover/link:opacity-100" />
                                      </a>
                                  </div>
                                ))}
                              </div>
                            )}

                             {/* Add Resource Button & Form */}
                             {addingResourceTo === subtask.id ? (
                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 animate-in fade-in slide-in-from-top-1">
                                  <div className="grid grid-cols-1 gap-2 mb-2">
                                    <input 
                                      type="text" 
                                      placeholder="Resource Title (e.g. Khan Academy Video)"
                                      className="text-xs p-2 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                      value={newResource.title}
                                      onChange={e => setNewResource({...newResource, title: e.target.value})}
                                      autoFocus
                                    />
                                    <input 
                                      type="text" 
                                      placeholder="URL (https://...)"
                                      className="text-xs p-2 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                      value={newResource.url}
                                      onChange={e => setNewResource({...newResource, url: e.target.value})}
                                    />
                                  </div>
                                  <div className="flex justify-end gap-2">
                                    <button 
                                      onClick={() => setAddingResourceTo(null)}
                                      className="text-xs px-2 py-1 text-slate-500 hover:text-slate-700"
                                    >
                                      Cancel
                                    </button>
                                    <button 
                                      onClick={() => addResource(task.id, subtask.id)}
                                      className="text-xs px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                                    >
                                      Save Link
                                    </button>
                                  </div>
                                </div>
                             ) : (
                               <button 
                                 onClick={() => {
                                   setAddingResourceTo(subtask.id);
                                   setNewResource({ title: '', url: '' });
                                 }}
                                 className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-indigo-600 transition-colors py-1"
                               >
                                 <Link size={10} />
                                 <span>Add Resource Link</span>
                               </button>
                             )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Manual Add Subtask Section */}
                  {isAddingSubtaskTo === task.id ? (
                    <div className="mt-4 bg-white p-4 rounded-xl border border-indigo-100 shadow-sm animate-in fade-in slide-in-from-top-2">
                       <h5 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                         <Plus size={16} className="text-indigo-500"/>
                         New Step
                       </h5>
                       <div className="space-y-3">
                          <input 
                            type="text" 
                            placeholder="Step description..." 
                            className="w-full text-sm p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            value={newManualSubtask.title}
                            onChange={e => setNewManualSubtask({...newManualSubtask, title: e.target.value})}
                            autoFocus
                          />
                          <div className="flex gap-3">
                             <div className="flex-1">
                                <label className="block text-xs font-semibold text-slate-500 mb-1">Duration (min)</label>
                                <input 
                                  type="number" 
                                  className="w-full text-sm p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                  value={newManualSubtask.duration}
                                  onChange={e => setNewManualSubtask({...newManualSubtask, duration: parseInt(e.target.value) || 0})}
                                />
                             </div>
                             <div className="flex-1">
                                <label className="block text-xs font-semibold text-slate-500 mb-1">Load</label>
                                <select 
                                  className="w-full text-sm p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                  value={newManualSubtask.cognitiveLoad}
                                  onChange={e => setNewManualSubtask({...newManualSubtask, cognitiveLoad: e.target.value as CognitiveLoad})}
                                >
                                  <option value={CognitiveLoad.LOW}>Low</option>
                                  <option value={CognitiveLoad.MEDIUM}>Medium</option>
                                  <option value={CognitiveLoad.HIGH}>High</option>
                                </select>
                             </div>
                          </div>
                          <div className="flex justify-end gap-2 pt-2">
                             <button 
                               onClick={() => setIsAddingSubtaskTo(null)}
                               className="text-sm px-3 py-2 text-slate-500 hover:text-slate-700"
                             >
                               Cancel
                             </button>
                             <button 
                               onClick={() => addManualSubtask(task.id)}
                               className="text-sm px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                             >
                               Add Step
                             </button>
                          </div>
                       </div>
                    </div>
                  ) : (
                    <button 
                      onClick={() => {
                        setIsAddingSubtaskTo(task.id);
                        setNewManualSubtask({ title: '', duration: 15, cognitiveLoad: CognitiveLoad.MEDIUM });
                      }}
                      className="mt-4 w-full py-2 border-2 border-dashed border-indigo-100 rounded-xl text-indigo-400 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 text-sm font-medium"
                    >
                      <Plus size={16} />
                      Add Step Manually
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TaskList;