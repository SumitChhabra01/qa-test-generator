# Starting the Servers

## Quick Start

### Option 1: Batch File (Windows - Double Click)
Simply double-click `start-servers.bat` to start both servers.

### Option 2: PowerShell Script (Windows)
Run in PowerShell:
```powershell
.\start-servers.ps1
```

### Option 3: Manual Start

**Backend Server:**
```bash
cd ai-test-planner
npm run dev
```

**Frontend Server (in a new terminal):**
```bash
cd ai-test-planner/ai-test-planner-frontend
npm start
```

## What the Scripts Do

1. **Stop any existing backend server** running on port 3001
2. **Start the backend server** in a new window (port 3001)
3. **Start the frontend server** in a new window (port 3000)

## Access Points

- **Backend API:** http://localhost:3001
- **Frontend App:** http://localhost:3000

## Stopping the Servers

Simply close the PowerShell/Command Prompt windows where the servers are running, or use:

```bash
# Stop backend (port 3001)
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Stop frontend (port 3000)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

