import React from 'react';
import { UserPreferences } from '../types';
import { Save, UserCircle, GraduationCap } from 'lucide-react';

interface ProfileSettingsProps {
  preferences: UserPreferences;
  setPreferences: React.Dispatch<React.SetStateAction<UserPreferences>>;
}

const GRADE_LEVELS = [
  "Elementary School (Grades 1-5)",
  "Middle School (Grades 6-8)",
  "High School - Freshman (Grade 9)",
  "High School - Sophomore (Grade 10)",
  "High School - Junior (Grade 11)",
  "High School - Senior (Grade 12)",
  "College - Undergraduate",
  "College - Graduate",
  "Lifelong Learner"
];

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ preferences, setPreferences }) => {
  const handleChange = (field: keyof UserPreferences, value: string) => {
    setPreferences(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-8 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 bg-indigo-100 text-indigo-600 rounded-full">
            <UserCircle size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Your Profile</h2>
            <p className="text-slate-500">Customize your experience and learning level.</p>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-8">
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-slate-700">Display Name</label>
          <div className="relative">
            <input
              type="text"
              value={preferences.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full p-4 pl-12 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="How should we address you?"
            />
            <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-semibold text-slate-700">Academic Grade Level</label>
          <p className="text-xs text-slate-500 mb-2">This helps our AI tailor task breakdowns and resource suggestions to your specific level.</p>
          <div className="relative">
             <select
              value={preferences.gradeLevel}
              onChange={(e) => handleChange('gradeLevel', e.target.value)}
              className="w-full p-4 pl-12 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
             >
               {GRADE_LEVELS.map(level => (
                 <option key={level} value={level}>{level}</option>
               ))}
             </select>
             <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          </div>
        </div>

        <div className="pt-4 flex justify-end">
           <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl transition-all font-medium shadow-lg shadow-indigo-200">
             <Save size={20} />
             <span>Changes Saved Automatically</span>
           </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;