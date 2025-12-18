import React, { useState, useEffect } from 'react';
import { Task, TaskStatus, UserPreferences } from './types';
import Dashboard from './components/Dashboard';
import TaskList from './components/TaskList';
import CalendarView from './components/CalendarView';
import ProfileSettings from './components/ProfileSettings';
import Login from './components/Login';
import { generateDailyBriefing } from './services/geminiService';
import { db } from './services/db';
import { LayoutDashboard, ListTodo, Sparkles, LogOut, Settings, Calendar, UserCircle, Loader2 } from 'lucide-react';

function App() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return db.isAuthenticated();
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks' | 'calendar' | 'settings'>('dashboard');
  
  // Data State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({ 
    name: 'Scholar', 
    gradeLevel: 'High School - Junior (Grade 11)' 
  });
  
  // Loading States
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [dailyTrigger, setDailyTrigger] = useState<string | null>(null);
  const [isLoadingBriefing, setIsLoadingBriefing] = useState(false);

  // Initial Data Load from Database
  useEffect(() => {
    const loadData = async () => {
      if (isAuthenticated) {
        setIsDataLoading(true);
        try {
          const [loadedTasks, loadedPrefs] = await Promise.all([
            db.getTasks(),
            db.getUserPreferences()
          ]);
          
          setTasks(loadedTasks);
          if (loadedPrefs) {
            setPreferences(loadedPrefs);
          }
        } catch (error) {
          console.error("Failed to load data from database:", error);
        } finally {
          setIsDataLoading(false);
        }
      }
    };

    loadData();
  }, [isAuthenticated]);

  // Persistence: Auto-save tasks to Database when they change
  useEffect(() => {
    if (isAuthenticated && !isDataLoading) {
      db.saveTasks(tasks);
    }
  }, [tasks, isAuthenticated, isDataLoading]);

  // Persistence: Auto-save preferences to Database
  useEffect(() => {
    if (isAuthenticated && !isDataLoading) {
      db.saveUserPreferences(preferences);
    }
  }, [preferences, isAuthenticated, isDataLoading]);

  // AI Briefing Generation
  useEffect(() => {
    const fetchBriefing = async () => {
      if (!isAuthenticated || isDataLoading || tasks.length === 0) return;
      
      // Only generate if we haven't already for this session (optimization)
      if (!dailyTrigger) {
        setIsLoadingBriefing(true);
        const briefing = await generateDailyBriefing(tasks, preferences.name);
        setDailyTrigger(briefing);
        setIsLoadingBriefing(false);
      }
    };

    fetchBriefing();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, isDataLoading, tasks.length]); 

  const handleLogin = (name: string) => {
    setIsAuthenticated(true);
    // Note: Session ID is already set by db.login() in the Login component
    
    // Update name locally if needed for immediate UI update, will be saved by effect
    if (!preferences.name || preferences.name === 'Scholar') {
      setPreferences(prev => ({ ...prev, name }));
    }
  };

  const handleLogout = async () => {
    await db.logout();
    setIsAuthenticated(false);
    setActiveTab('dashboard');
    setDailyTrigger(null);
    setTasks([]); // Clear data from memory
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  // Show loading screen while fetching initial data
  if (isDataLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center flex-col gap-4">
        <Loader2 size={40} className="text-indigo-600 animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Syncing with database...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Navigation */}
      <aside className="w-20 lg:w-64 bg-white border-r border-slate-200 flex-shrink-0 flex flex-col fixed h-full z-10 transition-all duration-300">
        <div className="p-6 flex items-center justify-center lg:justify-start gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200">
            S
          </div>
          <span className="hidden lg:block font-bold text-xl text-slate-800">ScholarSync</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
              activeTab === 'dashboard' 
                ? 'bg-indigo-50 text-indigo-600 font-semibold' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <LayoutDashboard size={24} />
            <span className="hidden lg:block">Overview</span>
          </button>
          
          <button
            onClick={() => setActiveTab('tasks')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
              activeTab === 'tasks' 
                ? 'bg-indigo-50 text-indigo-600 font-semibold' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <ListTodo size={24} />
            <span className="hidden lg:block">Tasks</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
              activeTab === 'calendar' 
                ? 'bg-indigo-50 text-indigo-600 font-semibold' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Calendar size={24} />
            <span className="hidden lg:block">Calendar</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100">
            <button 
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                activeTab === 'settings' 
                  ? 'bg-indigo-50 text-indigo-600 font-semibold' 
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Settings size={24} />
              <span className="hidden lg:block">Settings</span>
            </button>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
            >
              <LogOut size={24} />
              <span className="hidden lg:block">Sign Out</span>
            </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-20 lg:ml-64 p-6 lg:p-10 transition-all duration-300">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            </h1>
            <p className="text-slate-500">Welcome back, {preferences.name}.</p>
          </div>
          <div 
             className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full cursor-pointer hover:bg-slate-50 transition-colors"
             onClick={() => setActiveTab('settings')}
          >
             <UserCircle size={20} className="text-indigo-600" />
             <span className="text-sm font-medium text-slate-700 hidden sm:block">{preferences.gradeLevel}</span>
          </div>
        </header>

        {/* Daily Trigger / AI Briefing - Hide in Settings */}
        {activeTab !== 'settings' && (
          <div className="mb-8 relative overflow-hidden bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
            <div className="absolute top-0 right-0 p-3 opacity-10">
               <Sparkles size={120} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2 text-indigo-100 font-medium text-sm uppercase tracking-wide">
                <Sparkles size={16} />
                <span>Daily AI Briefing</span>
              </div>
              {isLoadingBriefing ? (
                <div className="animate-pulse flex space-x-4">
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 bg-white/20 rounded w-3/4"></div>
                    <div className="h-4 bg-white/20 rounded w-1/2"></div>
                  </div>
                </div>
              ) : (
                <p className="text-lg lg:text-xl font-medium leading-relaxed max-w-3xl">
                  "{dailyTrigger || "Let's make today productive!"}"
                </p>
              )}
            </div>
          </div>
        )}

        {/* View Switching */}
        <div className="animate-in fade-in duration-500">
          {activeTab === 'dashboard' && <Dashboard tasks={tasks} />}
          {activeTab === 'tasks' && <TaskList tasks={tasks} setTasks={setTasks} gradeLevel={preferences.gradeLevel} />}
          {activeTab === 'calendar' && <CalendarView tasks={tasks} />}
          {activeTab === 'settings' && <ProfileSettings preferences={preferences} setPreferences={setPreferences} />}
        </div>
      </main>
    </div>
  );
}

export default App;