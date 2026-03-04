import { GoogleGenAI, Type } from "@google/genai";
import { ProjectService } from "./ProjectService";
import { TaskService } from "./TaskService";

export class AIEngine {
  private ai: GoogleGenAI;

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  async generateProjectFromBrief(brief: string) {
    const response = await this.ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Generate a project plan for: ${brief}. Return a JSON object with 'name', 'description', and 'tasks' (array of {id, title, description, priority, estimated_hours, dependencies: [id]})`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  estimated_hours: { type: Type.NUMBER },
                  dependencies: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["id", "title", "priority"]
              }
            }
          },
          required: ["name", "tasks"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    
    // Transactional-like save
    const project = ProjectService.create(data.name, data.description || "");
    
    for (const task of data.tasks) {
      TaskService.createTask({
        ...task,
        project_id: project.id
      });
      
      if (task.dependencies) {
        for (const depId of task.dependencies) {
          TaskService.addDependency(task.id, depId);
        }
      }
    }

    return { projectId: project.id, ...data };
  }

  async predictRisks(projectId: string) {
    const tasks = TaskService.getByProject(projectId);
    const deps = TaskService.getDependenciesByProject(projectId);

    const response = await this.ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Analyze these tasks and dependencies for project risks: ${JSON.stringify({ tasks, deps })}. Return a JSON array of {risk_type, probability, impact, description}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              risk_type: { type: Type.STRING },
              probability: { type: Type.NUMBER },
              impact: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["risk_type", "probability", "impact"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  }

  async prioritizeTasks(projectId: string) {
    const tasks = TaskService.getByProject(projectId);
    
    const response = await this.ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Re-prioritize these tasks based on dependencies and bottlenecks: ${JSON.stringify(tasks)}. Return a JSON array of {id, priority (low/medium/high), reasoning}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              priority: { type: Type.STRING },
              reasoning: { type: Type.STRING }
            },
            required: ["id", "priority"]
          }
        }
      }
    });

    const priorities = JSON.parse(response.text || "[]");
    for (const p of priorities) {
      TaskService.updateTask(p.id, { priority: p.priority });
    }
    return priorities;
  }
}
