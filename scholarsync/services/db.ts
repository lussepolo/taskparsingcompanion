import { Task, TaskStatus, Priority, UserPreferences } from '../types';

/**
 * DATABASE CONFIGURATION
 * ----------------------
 * This service acts as the Central Data Access Layer (DAL).
 * It uses localStorage to persist data, but isolates data per user.
 */

const STORAGE_KEYS = {
  CURRENT_USER: 'scholarSync_current_userId',
  // Key generators
  getTaskKey: (userId: string) => `scholarSync_user_${userId}_tasks`,
  getPrefsKey: (userId: string) => `scholarSync_user_${userId}_prefs`
};

const DEFAULT_TASKS: Task[] = [
  {
    id: '1',
    title: 'Calculus Problem Set 4',
    subject: 'Math',
    dueDate: new Date().toISOString().split('T')[0],
    status: TaskStatus.TODO,
    priority: Priority.HIGH,
    estimatedHours: 2
  },
  {
    id: '2',
    title: 'Physics Lab Report',
    subject: 'Science',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    status: TaskStatus.IN_PROGRESS,
    priority: Priority.MEDIUM,
    estimatedHours: 3
  },
  {
    id: '3',
    title: 'Read Hamlet Act 1',
    subject: 'English',
    dueDate: new Date().toISOString().split('T')[0],
    completedAt: new Date().toISOString(),
    status: TaskStatus.COMPLETED,
    priority: Priority.LOW,
    estimatedHours: 1
  }
];

export const db = {
  /**
   * Check if a user is currently logged in
   */
  isAuthenticated(): boolean {
    return !!localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  },

  /**
   * Get Current User ID
   */
  getUserId(): string | null {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  },

  /**
   * Authenticate User
   */
  async login(email: string, password: string): Promise<{ name: string; token: string }> {
    // Simulate API Network Delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Create a stable ID from email (sanitized) to use as a storage key
    const userId = email.toLowerCase().trim().replace(/[^a-z0-9]/g, '_');
    
    // Extract display name from email
    const namePart = email.split('@')[0];
    const name = namePart.charAt(0).toUpperCase() + namePart.slice(1);
    
    // Set Session
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, userId);

    return {
      name: name || 'Scholar',
      token: 'mock-jwt-token-' + Date.now()
    };
  },

  /**
   * Clear Session (Logout)
   */
  async logout(): Promise<void> {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  /**
   * Fetch All Tasks for Current User
   */
  async getTasks(): Promise<Task[]> {
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate latency
    
    const userId = this.getUserId();
    if (!userId) return [];

    const key = STORAGE_KEYS.getTaskKey(userId);
    const saved = localStorage.getItem(key);
    
    if (saved) {
      return JSON.parse(saved);
    }
    // Return default seed data for a new user
    return DEFAULT_TASKS;
  },

  /**
   * Save Tasks for Current User
   */
  async saveTasks(tasks: Task[]): Promise<void> {
    const userId = this.getUserId();
    if (userId) {
       const key = STORAGE_KEYS.getTaskKey(userId);
       localStorage.setItem(key, JSON.stringify(tasks));
    }
  },

  /**
   * Get User Profile for Current User
   */
  async getUserPreferences(): Promise<UserPreferences | null> {
    const userId = this.getUserId();
    if (!userId) return null;

    const key = STORAGE_KEYS.getPrefsKey(userId);
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  },

  /**
   * Save User Profile for Current User
   */
  async saveUserPreferences(prefs: UserPreferences): Promise<void> {
    const userId = this.getUserId();
    if (userId) {
        const key = STORAGE_KEYS.getPrefsKey(userId);
        localStorage.setItem(key, JSON.stringify(prefs));
    }
  }
};