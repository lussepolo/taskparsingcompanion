import { GoogleGenAI } from "@google/genai";
import { Task, TaskStatus, SubTask, CognitiveLoad } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateDailyBriefing = async (tasks: Task[], userName: string): Promise<string> => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const pendingTasks = tasks.filter(t => t.status !== TaskStatus.COMPLETED && t.dueDate.startsWith(today));
    const overdueTasks = tasks.filter(t => t.status !== TaskStatus.COMPLETED && t.dueDate < today);
    
    // Calculate simple stats for context
    const completedToday = tasks.filter(t => t.status === TaskStatus.COMPLETED && t.dueDate === today).length;
    const totalToday = tasks.filter(t => t.dueDate === today).length;
    const progress = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;

    const prompt = `
      You are an enthusiastic and strict academic coach. 
      User: ${userName}
      Date: ${today}
      Current Progress Today: ${progress}%
      
      Tasks Context:
      - Overdue: ${overdueTasks.length}
      - Pending for Today: ${pendingTasks.map(t => `${t.subject}: ${t.title}`).join(', ')}
      
      Generate a short, punchy "Daily Trigger" briefing (max 100 words). 
      If progress is low, be pushing. If high, be congratulatory.
      Focus on the most critical tasks.
      Format plain text, no markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Let's get productive today!";
  } catch (error) {
    console.error("Gemini briefing failed", error);
    return `Welcome back, ${userName}! Let's tackle your tasks today.`;
  }
};

export const suggestPriorities = async (tasks: Task[]): Promise<string[]> => {
  try {
    const incomplete = tasks.filter(t => t.status !== TaskStatus.COMPLETED);
    const prompt = `
      Analyze these academic tasks and suggest the top 3 priorities based on due date and importance.
      Tasks: ${JSON.stringify(incomplete.map(t => ({ title: t.title, subject: t.subject, due: t.dueDate, priority: t.priority })))}
      
      Return a simple JSON array of strings (the task titles).
      Example: ["Math Homework", "History Essay"]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as string[];
  } catch (error) {
    console.error("Gemini priority suggestion failed", error);
    return [];
  }
};

interface ScaffoldResponseItem {
  title: string;
  cognitiveLoad: 'LOW' | 'MEDIUM' | 'HIGH';
  duration: number;
  requiredRepetitions: number;
  resources: { title: string; url: string; }[];
}

export const scaffoldTask = async (task: Task, gradeLevel: string): Promise<SubTask[]> => {
  try {
    const prompt = `
      Act as an Academic Neuroscientist applying Cognitive Load Theory and Spaced Repetition.
      The student is in "${gradeLevel}".
      The task is: "${task.title}" (Subject: ${task.subject}).
      
      Break this task into 3 to 6 smaller, strictly proximal steps.
      
      For each step, evaluate:
      1. **Cognitive Load**: (LOW, MEDIUM, HIGH) relative to the grade level.
      2. **Duration**: Estimated minutes to complete this specific step.
      3. **Mastery Repetitions**: How many times should this be reviewed or practiced to achieve mastery? (e.g., 1 for simple reading, 3-5 for complex problem solving or memorization).
      
      CRITICAL RESOURCE RULES:
      1. Use the Google Search tool to find ACTUAL educational resources.
      2. **LINK SAFETY**: Do NOT provide direct links to PDFs, Word docs, or deep query IDs.
      3. **STABILITY**: Prefer "Topic Landing Pages" on sites like Khan Academy, Wikipedia, Britannica, or Universities.
      
      Return ONLY a JSON array of objects with the following structure:
      [
        {
          "title": "Step title",
          "cognitiveLoad": "LOW",
          "duration": 15,
          "requiredRepetitions": 1,
          "resources": [
            { "title": "Resource Name", "url": "https://..." }
          ]
        }
      ]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const parsed = JSON.parse(text) as ScaffoldResponseItem[];
    
    return parsed.map(item => ({
      id: crypto.randomUUID(),
      title: item.title,
      completed: false,
      cognitiveLoad: (item.cognitiveLoad as CognitiveLoad) || CognitiveLoad.MEDIUM,
      duration: item.duration || 15,
      requiredRepetitions: item.requiredRepetitions || 1,
      currentRepetitions: 0,
      resources: item.resources || []
    }));

  } catch (error) {
    console.error("Gemini scaffolding failed", error);
    return [];
  }
};