import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, AreaChart, Area } from 'recharts';
import { Task, TaskStatus, CognitiveLoad } from '../types';
import { CheckCircle2, AlertCircle, Clock, Brain, Activity, Info } from 'lucide-react';

interface DashboardProps {
  tasks: Task[];
}

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#6366f1'];
const LOAD_COLORS = {
  [CognitiveLoad.LOW]: '#10b981',   // Emerald
  [CognitiveLoad.MEDIUM]: '#f59e0b', // Amber
  [CognitiveLoad.HIGH]: '#ef4444'    // Red
};

const Dashboard: React.FC<DashboardProps> = ({ tasks }) => {
  
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === TaskStatus.COMPLETED).length;
    const inProgress = tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length;
    const todo = tasks.filter(t => t.status === TaskStatus.TODO).length;
    
    // Calculate progress based on today's tasks specifically for the "Daily Trigger" feel
    const today = new Date().toISOString().split('T')[0];
    const todaysTasks = tasks.filter(t => t.dueDate.startsWith(today));
    const todayCompleted = todaysTasks.filter(t => t.status === TaskStatus.COMPLETED).length;
    const todayProgress = todaysTasks.length > 0 ? Math.round((todayCompleted / todaysTasks.length) * 100) : 0;

    return { total, completed, inProgress, todo, todayProgress, todaysTasksCount: todaysTasks.length };
  }, [tasks]);

  const pieData = [
    { name: 'Completed', value: stats.completed },
    { name: 'In Progress', value: stats.inProgress },
    { name: 'To Do', value: stats.todo },
  ].filter(d => d.value > 0);

  // Group by subject for bar chart
  const subjectData = useMemo(() => {
    const grouped: Record<string, number> = {};
    tasks.forEach(t => {
      grouped[t.subject] = (grouped[t.subject] || 0) + 1;
    });
    return Object.keys(grouped).map(key => ({
      name: key,
      tasks: grouped[key]
    }));
  }, [tasks]);

  // Analytics Data Processing
  const analyticsData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    return last7Days.map(date => {
      const dayData = { date: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }) } as any;
      
      // Initialize counters
      dayData.lowLoad = 0;
      dayData.medLoad = 0;
      dayData.highLoad = 0;
      
      // Initialize subject time map for this day
      const subjectMinutes: Record<string, number> = {};

      tasks.forEach(task => {
        // Handle Subtasks (Granular tracking)
        if (task.subtasks && task.subtasks.length > 0) {
           task.subtasks.forEach(st => {
             if (st.completed && st.completedAt && st.completedAt.startsWith(date)) {
               // Cognitive Load Count
               if (st.cognitiveLoad === CognitiveLoad.LOW) dayData.lowLoad++;
               if (st.cognitiveLoad === CognitiveLoad.MEDIUM) dayData.medLoad++;
               if (st.cognitiveLoad === CognitiveLoad.HIGH) dayData.highLoad++;
               
               // Time Tracking
               subjectMinutes[task.subject] = (subjectMinutes[task.subject] || 0) + st.duration;
             }
           });
        } 
        // Handle Whole Task completion (Coarse tracking if no subtasks)
        else if (task.status === TaskStatus.COMPLETED && task.completedAt && task.completedAt.startsWith(date)) {
           // Defaulting load to medium for whole tasks without breakdown
           dayData.medLoad++;
           subjectMinutes[task.subject] = (subjectMinutes[task.subject] || 0) + (task.estimatedHours * 60);
        }
      });

      // Merge subject times into dayData
      Object.keys(subjectMinutes).forEach(subj => {
        dayData[subj] = subjectMinutes[subj];
      });

      return dayData;
    });
  }, [tasks]);

  // Extract all unique subjects found in analytics for chart lines
  const uniqueSubjects = useMemo(() => {
    const subjects = new Set<string>();
    analyticsData.forEach((d: any) => {
      Object.keys(d).forEach(k => {
        if (k !== 'date' && k !== 'lowLoad' && k !== 'medLoad' && k !== 'highLoad') {
          subjects.add(k);
        }
      });
    });
    return Array.from(subjects);
  }, [analyticsData]);

  return (
    <div className="space-y-6">
      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Daily Progress</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.todayProgress}%</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-indigo-100 text-indigo-600 rounded-full">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Pending Tasks</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.inProgress + stats.todo}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-full">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Assignments Today</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.todaysTasksCount}</h3>
          </div>
        </div>
      </div>

      {/* Analytics Section */}
      <div className="mt-8">
        <div className="flex items-center gap-2 mb-4">
            <Activity className="text-indigo-600" size={24} />
            <h2 className="text-xl font-bold text-slate-800">Learning Analytics</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {/* Cognitive Load Trend */}
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-80 overflow-visible z-10">
              <div className="flex items-center justify-between mb-4">
                 <div className="flex items-center gap-2">
                    <Brain size={18} className="text-slate-400" />
                    <h3 className="text-lg font-semibold text-slate-800">Cognitive Load Trend</h3>
                    <div className="group relative">
                      <Info size={16} className="text-slate-400 hover:text-indigo-500 cursor-help transition-colors" />
                      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-72 p-4 bg-slate-800 text-white text-xs rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none">
                        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
                        <p className="font-bold text-sm mb-2 text-indigo-200">How is this calculated?</p>
                        <p className="mb-2 leading-relaxed">
                          Cognitive Load is an AI-driven estimate of the <strong>mental effort</strong> required to complete a task.
                        </p>
                        <p className="mb-2 leading-relaxed">
                          It adapts to your <strong>Grade Level</strong> and considers the <strong>Subject Complexity</strong> and <strong>Duration</strong>.
                        </p>
                        <div className="space-y-1 mt-3 pt-3 border-t border-slate-700">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            <span><strong>Low:</strong> Routine practice or review.</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                            <span><strong>Medium:</strong> Standard learning focus.</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-red-500"></span>
                            <span><strong>High:</strong> Deep analysis & problem solving.</span>
                          </div>
                        </div>
                      </div>
                    </div>
                 </div>
                 <span className="text-xs text-slate-400">Completed Steps (Last 7 Days)</span>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="lowLoad" name="Low Load" stackId="a" fill={LOAD_COLORS[CognitiveLoad.LOW]} radius={[0, 0, 4, 4]} barSize={30} />
                  <Bar dataKey="medLoad" name="Medium Load" stackId="a" fill={LOAD_COLORS[CognitiveLoad.MEDIUM]} barSize={30} />
                  <Bar dataKey="highLoad" name="High Load" stackId="a" fill={LOAD_COLORS[CognitiveLoad.HIGH]} radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
           </div>

           {/* Time Spent per Subject */}
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-80">
              <div className="flex items-center justify-between mb-4">
                 <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                   <Clock size={18} className="text-slate-400" />
                   Time Spent (Minutes)
                 </h3>
                 <span className="text-xs text-slate-400">By Subject (Last 7 Days)</span>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analyticsData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                     cursor={{stroke: '#cbd5e1'}}
                     contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  {uniqueSubjects.map((subject, index) => (
                    <Area 
                      key={subject} 
                      type="monotone" 
                      dataKey={subject} 
                      name={subject}
                      stackId="1" 
                      stroke={COLORS[index % COLORS.length]} 
                      fill={COLORS[index % COLORS.length]} 
                      fillOpacity={0.6}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/* Task Distribution Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-80">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Current Workload</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">No data available</div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-80">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Total Assignments by Subject</h3>
          {subjectData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectData}>
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="tasks" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">No data available</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;