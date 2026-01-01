# AI Test Planner

This project is an AI utility that generates test plans and strategies based on uploaded requirements and team size. It is built using React and TypeScript.

## Features

- Upload requirements files
- Generate test plans and strategies
- Responsive design for various devices

## Project Structure

```
ai-test-planner-frontend
├── public
│   ├── index.html          # Main HTML file
│   └── manifest.json       # PWA metadata
├── src
│   ├── components          # React components
│   │   └── UploadForm.tsx  # File upload form
│   ├── pages               # Application pages
│   │   ├── HomePage.tsx    # Landing page
│   │   └── ResultsPage.tsx  # Results display page
│   ├── services            # API service functions
│   │   └── api.ts          # API calls
│   ├── styles              # CSS styles
│   │   └── global.css      # Global styles
│   ├── App.tsx             # Main application component
│   └── index.tsx           # Entry point for React app
├── package.json            # npm configuration
├── tsconfig.json           # TypeScript configuration
└── README.md               # Project documentation
```

## Getting Started

1. Clone the repository:
   ```
   git clone <repository-url>
   ```

2. Navigate to the project directory:
   ```
   cd ai-test-planner-frontend
   ```

3. Install dependencies:
   ```
   npm install
   ```

4. Start the development server:
   ```
   npm start
   ```

5. Open your browser and go to `http://localhost:3000` to view the application.

## Usage

- Use the upload form on the home page to submit your requirements.
- Navigate to the results page to view the generated test plans and strategies.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License

This project is licensed under the MIT License.