-- Project Control Tower Database Schema (SQLite)

-- Projects Table: Stores high-level project information
CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'active', -- active, archived, completed
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tasks Table: Individual units of work
CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'todo', -- todo, in-progress, done
    priority TEXT DEFAULT 'medium', -- low, medium, high
    assignee TEXT,
    due_date TEXT,
    estimated_hours INTEGER DEFAULT 0,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Dependencies Table: Maps task relationships (Directed Acyclic Graph)
CREATE TABLE IF NOT EXISTS dependencies (
    id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL,
    depends_on_id TEXT NOT NULL,
    FOREIGN KEY(task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    FOREIGN KEY(depends_on_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- Milestones Table: Key project checkpoints
CREATE TABLE IF NOT EXISTS milestones (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    name TEXT NOT NULL,
    deadline TEXT,
    status TEXT DEFAULT 'pending',
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Resources Table: Team capacity and availability
CREATE TABLE IF NOT EXISTS resources (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT,
    capacity_weekly INTEGER DEFAULT 40,
    availability_status TEXT DEFAULT 'available',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Risks Table: AI-predicted or manually identified project risks
CREATE TABLE IF NOT EXISTS risks (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    risk_type TEXT NOT NULL, -- bottleneck, resource, timeline, technical
    probability INTEGER, -- 0-100
    impact TEXT, -- low, medium, high
    status TEXT DEFAULT 'identified', -- identified, mitigated, occurred
    description TEXT,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);
