import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(process.cwd(), "data");
const TEAM_DB_PATH = path.join(DATA_DIR, "team_database.json");
const LOGS_DB_PATH = path.join(DATA_DIR, "logs_database.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Seed team data if missing
const SEED_MEMBERS = [
  {
    id: "1",
    name: "Sarah Jenkins",
    role: "Lead Product Designer",
    email: "sarah.j@company.com",
    department: "Design",
    available: true,
    statusMessage: "Reviewing feedback on landing page",
    timezone: "EST (UTC -5)",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "2",
    name: "Michael Chen",
    role: "Senior Backend Engineer",
    email: "michael.c@company.com",
    department: "Engineering",
    available: false,
    statusMessage: "Deep focused on API migration",
    timezone: "PST (UTC -8)",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "3",
    name: "Aisha Rahman",
    role: "VP of Product",
    email: "aisha.r@company.com",
    department: "Product",
    available: true,
    statusMessage: "Available for quick alignment syncs",
    timezone: "GMT (UTC +0)",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "4",
    name: "David Kim",
    role: "Frontend Developer",
    email: "david.k@company.com",
    department: "Engineering",
    available: true,
    statusMessage: "Refactoring accessibility widgets",
    timezone: "KST (UTC +9)",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "5",
    name: "Emily Watson",
    role: "Content Strategist",
    email: "emily.w@company.com",
    department: "Marketing",
    available: false,
    statusMessage: "Out for lunch. Back in 1 hour",
    timezone: "GMT (UTC +1)",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "6",
    name: "Carlos Ruiz",
    role: "DevOps Specialist",
    email: "carlos.r@company.com",
    department: "Engineering",
    available: true,
    statusMessage: "Monitoring deployment pipeline stability",
    timezone: "CST (UTC -6)",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "7",
    name: "Sophia Li",
    role: "QA Engineer",
    email: "sophia.l@company.com",
    department: "Operations",
    available: true,
    statusMessage: "Writing automated end-to-end tests",
    timezone: "PST (UTC -8)",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "8",
    name: "James Peterson",
    role: "Talent Acquisition",
    email: "james.p@company.com",
    department: "Operations",
    available: false,
    statusMessage: "Conducting candidate interviews",
    timezone: "EST (UTC -5)",
    lastUpdated: new Date().toISOString()
  }
];

const SEED_LOGS = [
  {
    id: "log_1",
    memberId: "2",
    memberName: "Michael Chen",
    field: "available",
    oldValue: "true",
    newValue: "false",
    timestamp: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: "log_2",
    memberId: "2",
    memberName: "Michael Chen",
    field: "statusMessage",
    oldValue: "Working on bugs",
    newValue: "Deep focused on API migration",
    timestamp: new Date(Date.now() - 3500000).toISOString()
  },
  {
    id: "log_3",
    memberId: "3",
    memberName: "Aisha Rahman",
    field: "available",
    oldValue: "false",
    newValue: "true",
    timestamp: new Date(Date.now() - 1800000).toISOString()
  }
];

function readDB<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2), "utf-8");
      return fallback;
    }
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data) as T;
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
    return fallback;
  }
}

function writeDB<T>(filePath: string, data: T): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error);
  }
}

// Initialize database cache/state
let members = readDB<any[]>(TEAM_DB_PATH, SEED_MEMBERS);
let logs = readDB<any[]>(LOGS_DB_PATH, SEED_LOGS);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // GET: Retrieve all members
  app.get("/api/members", (req, res) => {
    res.json(members);
  });

  // GET: Retrieve logs
  app.get("/api/logs", (req, res) => {
    res.json(logs);
  });

  // PATCH: Complete partial update for a member
  app.patch("/api/members/:id", (req, res) => {
    const { id } = req.params;
    const body = req.body;

    const index = members.findIndex((m) => m.id === id);
    if (index === -1) {
      res.status(404).json({ error: "Team member not found" });
      return;
    }

    const currentMember = members[index];
    const originalAvailable = currentMember.available;
    const originalStatusMessage = currentMember.statusMessage;

    // Track fields to log updates
    const updatedMember = {
      ...currentMember,
      ...body,
      lastUpdated: new Date().toISOString()
    };

    members[index] = updatedMember;
    writeDB(TEAM_DB_PATH, members);

    // Create activity logs based on changes
    if (body.hasOwnProperty("available") && originalAvailable !== body.available) {
      const newLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        memberId: id,
        memberName: currentMember.name,
        field: "available",
        oldValue: originalAvailable.toString(),
        newValue: body.available.toString(),
        timestamp: new Date().toISOString()
      };
      logs.unshift(newLog);
      writeDB(LOGS_DB_PATH, logs);
    }

    if (body.hasOwnProperty("statusMessage") && originalStatusMessage !== body.statusMessage) {
      const newLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        memberId: id,
        memberName: currentMember.name,
        field: "statusMessage",
        oldValue: originalStatusMessage,
        newValue: body.statusMessage,
        timestamp: new Date().toISOString()
      };
      logs.unshift(newLog);
      writeDB(LOGS_DB_PATH, logs);
    }

    res.json(updatedMember);
  });

  // POST: Add new member
  app.post("/api/members", (req, res) => {
    const { name, role, email, department, timezone, available, statusMessage } = req.body;
    if (!name || !role || !email || !department) {
      res.status(400).json({ error: "Missing required fields: name, role, email, or department" });
      return;
    }

    const newMember = {
      id: `m_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name,
      role,
      email,
      department,
      available: available ?? true,
      statusMessage: statusMessage ?? "Joined the team!",
      timezone: timezone ?? "EST (UTC -5)",
      lastUpdated: new Date().toISOString()
    };

    members.push(newMember);
    writeDB(TEAM_DB_PATH, members);

    // Add activity log
    const newLog = {
      id: `log_${Date.now()}`,
      memberId: newMember.id,
      memberName: newMember.name,
      field: "available",
      oldValue: "none",
      newValue: "true",
      timestamp: new Date().toISOString()
    };
    logs.unshift(newLog);
    writeDB(LOGS_DB_PATH, logs);

    res.status(201).json(newMember);
  });

  // DELETE: Delete member
  app.delete("/api/members/:id", (req, res) => {
    const { id } = req.params;
    const index = members.findIndex((m) => m.id === id);
    if (index === -1) {
      res.status(404).json({ error: "Team member not found" });
      return;
    }

    const [deletedMember] = members.splice(index, 1);
    writeDB(TEAM_DB_PATH, members);

    // Filter out logs targeting deleted member or add closure log
    const closureLog = {
      id: `log_${Date.now()}`,
      memberId: id,
      memberName: deletedMember.name,
      field: "statusMessage",
      oldValue: deletedMember.statusMessage,
      newValue: "Removed from team directory",
      timestamp: new Date().toISOString()
    };
    logs.unshift(closureLog);
    writeDB(LOGS_DB_PATH, logs);

    res.json({ success: true, deletedMember });
  });

  // Serve static UI assets using standard fullstack Dev/Prod routes
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Team Availability Tracker running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
