import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { ProjectService } from "./server/services/ProjectService";
import { TaskService } from "./server/services/TaskService";
import { AIEngine } from "./server/services/AIEngine";
import { AnalyticsEngine } from "./server/services/AnalyticsEngine";

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());

  const aiEngine = new AIEngine(process.env.GEMINI_API_KEY!);

  // --- API Routes ---

  app.get("/api/projects", (req, res) => {
    res.json(ProjectService.getAll());
  });

  app.get("/api/projects/:id", (req, res) => {
    const project = ProjectService.getById(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  });

  app.post("/api/projects", (req, res) => {
    const { name, description } = req.body;
    res.json(ProjectService.create(name, description));
  });

  app.get("/api/projects/:id/data", (req, res) => {
    const { id } = req.params;
    const tasks = TaskService.getByProject(id);
    const dependencies = TaskService.getDependenciesByProject(id);
    res.json({ tasks, dependencies });
  });

  app.post("/api/tasks", (req, res) => {
    const task = {
      id: Math.random().toString(36).substring(2, 9),
      ...req.body
    };
    TaskService.createTask(task);
    res.json(task);
  });

  app.patch("/api/tasks/:id", (req, res) => {
    const updated = TaskService.updateTask(req.params.id, req.body);
    res.json(updated);
  });

  app.post("/api/dependencies", (req, res) => {
    const { task_id, depends_on_id } = req.body;
    TaskService.addDependency(task_id, depends_on_id);
    res.json({ success: true });
  });

  app.get("/api/projects/:id/analytics", (req, res) => {
    const { id } = req.params;
    res.json(AnalyticsEngine.getProjectHealth(id));
  });

  app.post("/api/ai/generate", async (req, res) => {
    const { brief } = req.body;
    try {
      const result = await aiEngine.generateProjectFromBrief(brief);
      res.json(result);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "AI Generation failed" });
    }
  });

  app.get("/api/projects/:id/risks", async (req, res) => {
    const { id } = req.params;
    try {
      const risks = await aiEngine.predictRisks(id);
      res.json(risks);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Risk prediction failed" });
    }
  });

  app.post("/api/ai/prioritize/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const priorities = await aiEngine.prioritizeTasks(id);
      res.json(priorities);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "AI Prioritization failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(3000, "0.0.0.0", () => {
    console.log("Server running on http://localhost:3000");
  });
}

startServer();
