# AI Test Planner - Complete Setup Guide

An intelligent test planning utility that uses AI to extract functional requirements from Business Requirements Documents (BRD) and automatically generates comprehensive test plans and test cases.

## 🚀 Features

- **AI-Powered Requirement Extraction**: Uses Google Gemini AI to intelligently extract functional requirements from BRD documents
- **Smart Requirement Selection**: Review and select which requirements to include in test case generation
- **Automatic Test Case Generation**: Generates positive, negative, and edge test cases
- **Multiple File Format Support**: Upload DOCX, PDF, or TXT files
- **Export Options**: Export test cases in Excel (.xlsx) or JSON format
- **Modern UI**: React-based frontend with Material-UI components

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **npm** (v7 or higher)
- **Google API Key** (for AI-powered requirement extraction)
  - Get your API key from: https://makersuite.google.com/app/apikey

## 🛠️ Installation & Setup

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd qa_plan_generator
```

### Step 2: Install Backend Dependencies

```bash
cd ai-test-planner
npm install
```

### Step 3: Install Frontend Dependencies

```bash
cd ai-test-planner-frontend
npm install
cd ..
```

### Step 4: Configure Environment Variables

**IMPORTANT**: You must create a `.env` file in the `ai-test-planner` directory to use the AI-powered requirement extraction.

1. Navigate to the `ai-test-planner` directory:
   ```bash
   cd ai-test-planner
   ```

2. Create a `.env` file:
   ```bash
   # On Windows (PowerShell)
   New-Item .env
   
   # On Windows (CMD)
   type nul > .env
   
   # On Linux/Mac
   touch .env
   ```

3. Add your Google API key to the `.env` file:
   ```env
   # Google Gemini API Configuration (Required for AI extraction)
   GOOGLE_API_KEY=your-google-api-key-here
   
   # Optional: Specify AI provider explicitly
   # AI_PROVIDER=google
   
   # Optional: Customize the Google model (default: gemini-pro)
   # GOOGLE_MODEL=gemini-pro
   
   # Server Configuration
   PORT=3001
   NODE_ENV=development
   CORS_ORIGIN=*
   ```

4. **Get Your Google API Key**:
   - Visit: https://makersuite.google.com/app/apikey
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy the key and paste it in your `.env` file

**Note**: The `.env` file is already in `.gitignore` and will not be committed to version control.

### Step 5: Verify Setup

Make sure your `.env` file is in the correct location:
```
qa_plan_generator/
└── ai-test-planner/
    ├── .env          ← Your API key goes here
    ├── package.json
    └── src/
```

## 🎯 Running the Application

### Quick Start (Recommended)

Use the provided startup script:

**Windows:**
```bash
cd ai-test-planner
start-servers.bat
```

**PowerShell:**
```bash
cd ai-test-planner
.\start-servers.ps1
```

This will:
- Stop any existing servers
- Start the backend server (port 3001)
- Start the frontend server (port 3000)

### Manual Start

**Terminal 1 - Backend Server:**
```bash
cd ai-test-planner
npm run dev
```

**Terminal 2 - Frontend Server:**
```bash
cd ai-test-planner/ai-test-planner-frontend
npm start
```

## 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## 📖 How to Use

1. **Upload BRD Document**
   - Click "Upload Requirements File"
   - Select a DOCX, PDF, or TXT file containing your Business Requirements Document
   - Enter team size (optional)

2. **Review Extracted Requirements**
   - The AI will analyze your document and extract functional requirements
   - Review the extracted requirements
   - Select/deselect requirements using checkboxes
   - Use "Select All" or "Deselect All" for quick selection

3. **Generate Test Cases**
   - Click "Generate Test Cases" with your selected requirements
   - View the generated test plan with positive, negative, and edge cases

4. **Export Results**
   - Export test cases to Excel (.xlsx) or JSON format
   - Download and use in your testing workflow

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `GOOGLE_API_KEY` | Google Gemini API key for AI extraction | **Yes** | - |
| `AI_PROVIDER` | AI provider to use (`google` or `openai`) | No | Auto-detect |
| `GOOGLE_MODEL` | Google Gemini model name | No | `gemini-pro` |
| `PORT` | Backend server port | No | `3001` |
| `NODE_ENV` | Environment mode | No | `development` |
| `CORS_ORIGIN` | Allowed CORS origin | No | `*` |

### Without API Key

If you don't provide a Google API key, the system will use a fallback extraction method that uses heuristics to identify requirements. However, **AI-powered extraction provides much better results** and is recommended.

## 📁 Project Structure

```
qa_plan_generator/
├── ai-test-planner/                 # Backend server
│   ├── src/
│   │   ├── app.ts                   # Express app setup
│   │   ├── routes/                  # API routes
│   │   ├── services/
│   │   │   ├── ai-requirement-extractor.ts  # AI extraction logic
│   │   │   ├── requirement-parser/  # File parsers
│   │   │   └── test-case-generator/ # Test case generation
│   │   └── utils/                   # Utilities
│   ├── .env                         # Environment variables (create this!)
│   ├── .gitignore                   # Git ignore rules
│   ├── start-servers.bat           # Quick start script (Windows)
│   ├── start-servers.ps1           # Quick start script (PowerShell)
│   └── package.json
│
└── ai-test-planner-frontend/        # Frontend React app
    ├── src/
    │   ├── App.tsx                  # Main app component
    │   └── components/              # UI components
    └── package.json
```

## 🔌 API Endpoints

### Backend API (Port 3001)

- `POST /api/upload` - Upload and extract requirements from BRD file
- `POST /api/generate-test-plan` - Generate test plan from selected requirements
- `POST /api/export/excel` - Export test cases to Excel
- `POST /api/export/json` - Export test cases to JSON
- `GET /health` - Health check endpoint

## 🐛 Troubleshooting

### AI Extraction Not Working

1. **Check API Key**:
   - Verify `.env` file exists in `ai-test-planner` directory
   - Ensure `GOOGLE_API_KEY` is set correctly (no quotes, no spaces)
   - Restart the backend server after changing `.env`

2. **Check Console Logs**:
   - Look for `[AI Extractor]` messages in backend console
   - Should see: `Google API Key found: true`
   - Should see: `Using Google Gemini API with model: gemini-pro`

3. **Verify API Key**:
   - Test your API key at: https://makersuite.google.com/app/apikey
   - Ensure the API key has proper permissions

### Port Already in Use

If you see `EADDRINUSE: address already in use :::3001`:

**Windows:**
```bash
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

**Linux/Mac:**
```bash
lsof -ti:3001 | xargs kill -9
```

### Frontend Not Connecting to Backend

1. Ensure both servers are running
2. Check backend is on port 3001
3. Check frontend is on port 3000
4. Verify CORS settings in `.env` if needed

## 🔒 Security Notes

- **Never commit `.env` file** - It's already in `.gitignore`
- **Keep API keys secure** - Don't share them publicly
- **Use environment-specific keys** - Different keys for dev/prod
- **Rotate keys regularly** - For better security

## 📝 Development

### Building for Production

```bash
cd ai-test-planner
npm run build
npm start
```

### Running Tests

```bash
cd ai-test-planner
npm test
```

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review console logs for error messages
3. Ensure all prerequisites are installed
4. Verify `.env` file is configured correctly

---

**Remember**: You must create a `.env` file with your `GOOGLE_API_KEY` for the AI-powered requirement extraction to work!

