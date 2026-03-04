import db from "../db";

export class ProjectService {
  static getAll() {
    return db.prepare("SELECT * FROM projects ORDER BY created_at DESC").all();
  }

  static getById(id: string) {
    return db.prepare("SELECT * FROM projects WHERE id = ?").get(id);
  }

  static create(name: string, description: string) {
    const id = Math.random().toString(36).substring(2, 9);
    db.prepare("INSERT INTO projects (id, name, description) VALUES (?, ?, ?)").run(id, name, description);
    return { id, name, description };
  }

  static delete(id: string) {
    db.prepare("DELETE FROM projects WHERE id = ?").run(id);
  }
}
