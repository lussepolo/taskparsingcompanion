import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { Task, Priority } from '../types';

interface CalendarViewProps {
  tasks: Task[];
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CalendarView: React.FC<CalendarViewProps> = ({ tasks }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  // Group tasks by date string (YYYY-MM-DD)
  const tasksByDate = useMemo(() => {
    const map: Record<string, Task[]> = {};
    tasks.forEach(task => {
      if (!map[task.dueDate]) {
        map[task.dueDate] = [];
      }
      map[task.dueDate].push(task);
    });
    return map;
  }, [tasks]);

  const getPriorityColor = (p: Priority) => {
     switch (p) {
       case Priority.HIGH: return 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100';
       case Priority.MEDIUM: return 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100';
       case Priority.LOW: return 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100';
       default: return 'bg-slate-50 text-slate-700';
     }
  };

  const renderDays = () => {
    const days = [];
    
    // Empty cells for days before the 1st
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="min-h-[120px] bg-slate-50/50 border-b border-r border-slate-100" />);
    }

    // Actual days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayTasks = tasksByDate[dateStr] || [];
      const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

      days.push(
        <div key={day} className={`min-h-[120px] p-2 border-b border-r border-slate-100 flex flex-col gap-1 transition-colors hover:bg-slate-50 ${isToday ? 'bg-indigo-50/20' : 'bg-white'}`}>
          <div className="flex justify-between items-start mb-1">
             <span className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-indigo-600 text-white' : 'text-slate-700'}`}>
               {day}
             </span>
             {dayTasks.length > 0 && (
                <span className="text-xs font-medium text-slate-400">{dayTasks.length} due</span>
             )}
          </div>
          <div className="flex-1 flex flex-col gap-1 overflow-y-auto max-h-[100px]">
            {dayTasks.map(task => (
              <div 
                key={task.id} 
                className={`text-xs px-2 py-1 rounded border truncate cursor-default transition-colors ${getPriorityColor(task.priority)}`}
                title={task.title}
              >
                 {task.title}
              </div>
            ))}
          </div>
        </div>
      );
    }
    return days;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
           <CalendarIcon className="text-indigo-600" size={24}/>
           {currentDate.toLocaleDateString('default', { month: 'long', year: 'numeric' })}
        </h2>
        <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
          <button onClick={prevMonth} className="p-2 hover:bg-white hover:shadow-sm rounded-md text-slate-600 transition-all">
            <ChevronLeft size={20} />
          </button>
          <button onClick={goToToday} className="px-4 py-1.5 text-sm font-medium text-slate-600 hover:bg-white hover:shadow-sm rounded-md transition-all">
            Today
          </button>
          <button onClick={nextMonth} className="p-2 hover:bg-white hover:shadow-sm rounded-md text-slate-600 transition-all">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Weekdays Header */}
      <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">
        {WEEKDAYS.map(day => (
          <div key={day} className="py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 bg-slate-100 border-l border-t border-slate-100">
        {renderDays()}
      </div>
    </div>
  );
};

export default CalendarView;