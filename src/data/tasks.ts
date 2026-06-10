import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Task {
  id: number;
  title: string;
  date: string;
  stripColor: string;
  completed: boolean;
  description?: string;
  startTime?: string;
  endTime?: string;
  priority?: "High" | "Medium" | "Low";
  alert?: boolean;
}

const todayDateStr = new Date().toLocaleDateString("en-GB", { day: 'numeric', month: 'short' });
const tomorrowDate = new Date();
tomorrowDate.setDate(tomorrowDate.getDate() + 1);
const tomorrowDateStr = tomorrowDate.toLocaleDateString("en-GB", { day: 'numeric', month: 'short' });

export const initialTasks: Task[] = [
  { id: 1, title: "Mobile App Research", date: todayDateStr, stripColor: "#FFB09C", completed: true, priority: "High" },
  { id: 2, title: "Prepare Wireframe for Main Flow", date: todayDateStr, stripColor: "#BDE6D0", completed: true, priority: "Medium" },
  { id: 3, title: "Prepare Screens", date: todayDateStr, stripColor: "#F2A7E1", completed: false, priority: "Low" },
  { id: 4, title: "Design System Update", date: tomorrowDateStr, stripColor: "#BDE6D0", completed: false, priority: "Medium" },
  { id: 5, title: "Client Meeting", date: tomorrowDateStr, stripColor: "#9C67F9", completed: false, priority: "High" },
];

const TASKS_STORAGE_KEY = '@my_tasks';

export const loadTasks = async (): Promise<Task[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (jsonValue != null) {
      return JSON.parse(jsonValue);
    }
  } catch (e) {
    console.error("Failed to load tasks", e);
  }
  return initialTasks;
};

export const saveTasks = async (tasks: Task[]) => {
  try {
    const jsonValue = JSON.stringify(tasks);
    await AsyncStorage.setItem(TASKS_STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error("Failed to save tasks", e);
  }
};
