import db from "../db";
import { TaskService } from "./TaskService";

export class AnalyticsEngine {
  static getProjectHealth(projectId: string) {
    const tasks: any[] = TaskService.getByProject(projectId);
    if (tasks.length === 0) return { health: 100, progress: 0 };

    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const progress = (completedTasks / tasks.length) * 100;

    // Simple health logic: more high priority tasks in 'todo' reduces health
    const highPriorityTodo = tasks.filter(t => t.priority === 'high' && t.status === 'todo').length;
    const health = Math.max(0, 100 - (highPriorityTodo * 10));

    return {
      health,
      progress,
      totalTasks: tasks.length,
      completedTasks
    };
  }

  static getTeamCapacity() {
    return db.prepare("SELECT * FROM resources").all();
  }
}
