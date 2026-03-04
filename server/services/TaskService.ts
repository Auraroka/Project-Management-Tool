import db from "../db";

export class TaskService {
  static getByProject(projectId: string) {
    return db.prepare("SELECT * FROM tasks WHERE project_id = ?").all(projectId);
  }

  static getDependenciesByProject(projectId: string) {
    return db.prepare(`
      SELECT d.* FROM dependencies d 
      JOIN tasks t ON d.task_id = t.id 
      WHERE t.project_id = ?
    `).all(projectId);
  }

  static createTask(task: any) {
    const { id, project_id, title, description, priority, estimated_hours } = task;
    db.prepare(`
      INSERT INTO tasks (id, project_id, title, description, priority, estimated_hours) 
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, project_id, title, description || "", priority, estimated_hours || 1);
  }

  static addDependency(taskId: string, dependsOnId: string) {
    const id = Math.random().toString(36).substring(2, 9);
    db.prepare("INSERT INTO dependencies (id, task_id, depends_on_id) VALUES (?, ?, ?)").run(id, taskId, dependsOnId);
  }

  static updateTask(id: string, updates: any) {
    const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    const values = Object.values(updates);
    db.prepare(`UPDATE tasks SET ${fields} WHERE id = ?`).run(...values, id);
    return db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  }
}
