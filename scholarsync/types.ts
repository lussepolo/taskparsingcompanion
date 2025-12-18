export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export enum CognitiveLoad {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export interface Resource {
  title: string;
  url: string;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string; // ISO Date string
  resources?: Resource[];
  cognitiveLoad: CognitiveLoad;
  duration: number; // in minutes
  requiredRepetitions: number; // for mastery
  currentRepetitions: number;
}

export interface Task {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // ISO Date string
  completedAt?: string; // ISO Date string
  status: TaskStatus;
  priority: Priority;
  estimatedHours: number;
  subtasks?: SubTask[];
}

export interface DailyStats {
  date: string;
  completionRate: number; // 0-100
  tasksCompleted: number;
  totalTasks: number;
}

export interface UserPreferences {
  name: string;
  gradeLevel: string;
}