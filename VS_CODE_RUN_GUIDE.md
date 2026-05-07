# 🚀 VS Code Run Guide - Health Nova Telemedicine

## 📋 VS Code Setup & Run Commands

### 🔧 **VS Code Terminal Commands**

#### **1. Open Project in VS Code**
```bash
# Navigate to project directory in terminal
cd "d:/telemedicine project fsd/telemedicine project fsd/telemedicine project fsd"

# Open in VS Code
code .
```

#### **2. Install Dependencies**
```bash
# In VS Code terminal (Ctrl + ` or View → Terminal)
npm install
```

#### **3. Start Backend Server**
```bash
# Open NEW terminal in VS Code (Ctrl + Shift + `)
# Terminal 1 - Backend Server
node server.js
```

#### **4. Start Frontend Development Server**
```bash
# Open another NEW terminal in VS Code (Ctrl + Shift + `)
# Terminal 2 - Frontend Server
npm run dev
```

## 🎯 **VS Code Terminal Management**

### **Multiple Terminals Setup**
1. **Terminal 1**: Backend Server (`node server.js`)
2. **Terminal 2**: Frontend Server (`npm run dev`)
3. **Terminal 3**: Commands/Testing (optional)

### **Terminal Shortcuts in VS Code**
- **Open Terminal**: `Ctrl + ` (backtick)
- **New Terminal**: `Ctrl + Shift + ` 
- **Split Terminal**: Right-click → "Split Terminal"
- **Close Terminal**: Click trash can icon or `Ctrl + W`

## 🌐 Access URLs After Running

### **Frontend Application**
- **URL**: http://localhost:3000
- **Status**: 🟢 Running when you see "Local: http://localhost:3000"
- **Features**: Login, Register, Dashboard, Chat, Book Appointments

### **Backend API Server**
- **URL**: http://localhost:4000
- **Status**: 🟢 Running when you see "Server running on port 4000"
- **API Endpoints**: `/api/auth/login`, `/api/auth/register`, `/api/appointments`

## 🔍 VS Code Run Verification

### **Check Backend is Running**
```bash
# In terminal, should see:
Server running on port 4000
Server started successfully!
```

### **Check Frontend is Running**
```bash
# In terminal, should see:
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

## 📝 VS Code Tasks Configuration

### **Create .vscode/tasks.json**
```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Start Backend",
      "type": "shell",
      "command": "node",
      "args": ["server.js"],
      "group": "build",
      "presentation": {
        "echo": true,
        "reveal": "always",
        "focus": false,
        "panel": "new"
      }
    },
    {
      "label": "Start Frontend",
      "type": "shell",
      "command": "npm",
      "args": ["run", "dev"],
      "group": "build",
      "presentation": {
        "echo": true,
        "reveal": "always",
        "focus": false,
        "panel": "new"
      }
    },
    {
      "label": "Start Both Servers",
      "dependsOrder": "parallel",
      "dependsOn": ["Start Backend", "Start Frontend"]
    }
  ]
}
```

### **Create .vscode/launch.json**
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Backend",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/server.js",
      "console": "integratedTerminal",
      "restart": true,
      "runtimeExecutable": "node"
    }
  ]
}
```

## 🎯 VS Code Quick Run Steps

### **Step 1: Open Project**
```bash
# In Windows Command Prompt or PowerShell
cd "d:/telemedicine project fsd/telemedicine project fsd/telemedicine project fsd"
code .
```

### **Step 2: Install Dependencies**
```bash
# In VS Code terminal
npm install
```

### **Step 3: Run Servers**
```bash
# Method 1: Using VS Code Tasks (Ctrl + Shift + P → Tasks: Run Task)
# Choose "Start Both Servers"

# Method 2: Manual Terminal Commands
# Terminal 1: node server.js
# Terminal 2: npm run dev
```

### **Step 4: Access Application**
- Open browser: http://localhost:3000
- Test all features: Login, Register, Chat, Dashboard

## 🔧 VS Code Extensions Recommended

### **Essential Extensions**
```bash
# Install these VS Code extensions:
1. ES7+ React/Redux/React-Native snippets
2. Prettier - Code formatter
3. ESLint
4. Auto Rename Tag
5. Bracket Pair Colorizer
6. GitLens
7. Live Server
8. Thunder Client (for API testing)
```

### **Extension Installation**
```bash
# In VS Code:
1. Ctrl + Shift + X
2. Search for each extension
3. Click Install
```

## 🐛 VS Code Debugging

### **Debug Backend Server**
```bash
# Set breakpoints in server.js
# Press F5 or go to Run and Debug panel
# Select "Debug Backend" configuration
```

### **Debug Frontend**
```bash
# Use browser developer tools:
# In Chrome: F12 → Sources tab
# Or VS Code Chrome extension for debugging
```

## 📱 VS Code Mobile Testing

### **Test Mobile View**
```bash
# In Chrome DevTools (F12):
1. Click device toggle icon
2. Select mobile device (iPhone, Android, etc.)
3. Test responsive design
```

## 🔍 VS Code File Explorer Structure

### **Important Files to Edit**
```
📁 telemedicine project fsd/
├── 📄 package.json              # Dependencies and scripts
├── 📄 server.js                 # Backend server
├── 📄 RUN_COMMENTS.md           # Run documentation
├── 📁 .vscode/                  # VS Code configuration
│   ├── 📄 tasks.json            # Automated tasks
│   └── 📄 launch.json           # Debug configurations
├── 📁 src/
│   ├── 📄 App.tsx               # Main routing
│   ├── 📄 index.css             # Global styles
│   ├── 📁 components/
│   │   └── 📄 ChatWithDoctor.tsx # AI chatbot
│   └── 📁 pages/
│       ├── 📄 Login.tsx          # Login page
│       ├── 📄 Register.tsx       # Registration
│       ├── 📄 PatientDashboard.tsx # Patient UI
│       ├── 📄 DoctorDashboard.tsx  # Doctor UI
│       └── 📄 BookAppointment.tsx  # Booking system
└── 📁 styles/
    └── 📄 pastel-theme.css      # Light blue theme
```

## 🚨 Common VS Code Issues & Solutions

### **Issue: Port Already in Use**
```bash
# Solution: Kill process on port
# For Windows:
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Or use different port:
npm run dev -- --port 3001
```

### **Issue: Module Not Found**
```bash
# Solution: Install dependencies
npm install
# Or clear cache:
npm cache clean --force
npm install
```

### **Issue: VS Code Terminal Not Working**
```bash
# Solution: Restart VS Code
# Or change default terminal:
# File → Preferences → Settings → Terminal → Integrated → Shell
```

## 🎯 VS Code Keyboard Shortcuts

### **Essential Shortcuts**
- **Open Terminal**: `Ctrl + ``
- **New Terminal**: `Ctrl + Shift + ``
- **Toggle Sidebar**: `Ctrl + B`
- **Open File**: `Ctrl + P`
- **Search Files**: `Ctrl + Shift + F`
- **Save All**: `Ctrl + K + S`
- **Run Task**: `Ctrl + Shift + P` → "Tasks: Run Task"
- **Start Debugging**: `F5`
- **Toggle Comment**: `Ctrl + /`

## 📊 VS Code Performance Tips

### **Optimize VS Code for Project**
```bash
# 1. Exclude node_modules from search
# File → Preferences → Settings → Search → Exclude
# Add: "**/node_modules", "**/dist", "**/build"

# 2. Enable Auto Save
# File → Preferences → Settings → Files → Auto Save

# 3. Use Git for version control
# Initialize: git init
# Add files: git add .
# Commit: git commit -m "Initial commit"
```

## 🎉 Quick Run Summary

### **One-Command Run (After Setup)**
```bash
# In VS Code terminal:
npm run dev  # Frontend only
node server.js  # Backend only
```

### **Full Application Start**
1. **Open VS Code**: `code .` in project folder
2. **Install**: `npm install`
3. **Terminal 1**: `node server.js`
4. **Terminal 2**: `npm run dev`
5. **Access**: http://localhost:3000
6. **Test**: Login, Register, Chat functionality

---

## ✅ VS Code Run Checklist

- [ ] Project opened in VS Code
- [ ] Dependencies installed (`npm install`)
- [ ] Backend server running (`node server.js`)
- [ ] Frontend server running (`npm run dev`)
- [ ] Accessible at http://localhost:3000
- [ ] Light blue theme visible
- [ ] All pages working correctly
- [ ] Chat with AI responding
- [ ] Appointment booking functional

**🎉 Your Health Nova telemedicine application is ready to run in VS Code!**

**Access your beautiful light blue themed healthcare app at**: http://localhost:3000 🏥💙
