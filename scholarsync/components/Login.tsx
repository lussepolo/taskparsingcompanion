import React, { useState } from 'react';
import { User, Lock, ArrowRight, Loader2, Sparkles, Brain, BarChart3, ShieldCheck } from 'lucide-react';
import { db } from '../services/db';

interface LoginProps {
  onLogin: (name: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!email || !password) {
        throw new Error('Please enter both your email and password.');
      }

      // Use the Database Service to authenticate
      const user = await db.login(email, password);
      onLogin(user.name);
      
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 lg:p-0">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px] animate-in fade-in zoom-in-95 duration-500">
        
        {/* Left Side - Value Props & Info */}
        <div className="md:w-1/2 bg-indigo-600 p-8 lg:p-12 text-white flex flex-col justify-between relative overflow-hidden">
           {/* Background Decorations */}
           <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white via-indigo-900 to-transparent pointer-events-none"></div>
           <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
              <Sparkles size={200} />
           </div>

           <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center font-bold text-xl ring-1 ring-white/30">
                  S
                </div>
                <span className="font-bold text-2xl tracking-tight">ScholarSync</span>
              </div>
              
              <h2 className="text-3xl lg:text-4xl font-bold mb-6 leading-tight">
                Master your academic journey with AI.
              </h2>
              
              <div className="space-y-8 mt-8">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm border border-white/10">
                    <Brain size={24} className="text-indigo-200" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">AI Task Scaffolding</h3>
                    <p className="text-indigo-100 text-sm leading-relaxed mt-1">
                      Instantly break down complex assignments into manageable, neuroscience-backed steps.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                   <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm border border-white/10">
                    <BarChart3 size={24} className="text-indigo-200" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Smart Analytics</h3>
                    <p className="text-indigo-100 text-sm leading-relaxed mt-1">
                      Visualize your progress with cognitive load tracking and daily productivity triggers.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                   <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm border border-white/10">
                    <ShieldCheck size={24} className="text-indigo-200" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Private & Secure</h3>
                    <p className="text-indigo-100 text-sm leading-relaxed mt-1">
                      Your data is stored locally on your device for maximum privacy and speed.
                    </p>
                  </div>
                </div>
              </div>
           </div>

           <div className="relative z-10 mt-8 text-xs text-indigo-200 font-medium">
             Trusted by students worldwide.
           </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="md:w-1/2 p-8 lg:p-12 flex flex-col justify-center bg-white">
          <div className="max-w-sm mx-auto w-full">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-800">Welcome Back</h2>
              <p className="text-slate-500 text-sm mt-2">Sign in to access your dashboard and tasks.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Email</label>
                <div className="relative group">
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-800 font-medium placeholder:text-slate-400"
                    placeholder="name@school.edu"
                  />
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Password</label>
                  <a href="#" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">Forgot Password?</a>
                </div>
                <div className="relative group">
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-800 font-medium placeholder:text-slate-400"
                    placeholder="••••••••"
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                </div>
              </div>

              {error && (
                <div className="text-red-500 text-sm font-medium bg-red-50 p-3 rounded-lg flex items-center justify-center border border-red-100 animate-in fade-in slide-in-from-top-1 text-center">
                  {error}
                </div>
              )}

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed disabled:shadow-none mt-2"
              >
                {isLoading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              <p className="text-sm text-slate-500">
                New to ScholarSync? <button type="button" className="text-indigo-600 font-bold hover:underline ml-1" onClick={() => setError('Registration is currently invite-only.')}>Create Account</button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;