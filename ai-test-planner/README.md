# AI Test Planner

AI Test Planner is a utility designed to automate the creation of test plans and strategies based on uploaded requirements. It supports various file formats and integrates with Azure DevOps to fetch user stories.

## Features

- **Requirement Parsing**: Upload requirements from local files (.docx, .pdf, .txt) or fetch them directly from Azure DevOps.
- **Test Case Generation**: Automatically generates positive, negative, and edge test cases based on the parsed requirements.
- **Output Formats**: Export test cases in both JSON and Excel formats.
- **Customizable**: Adjust the test plan and strategy based on team size and specific project needs.

## Project Structure

```
ai-test-planner
├── src
│   ├── app.ts
│   ├── services
│   │   ├── requirement-parser
│   │   │   ├── azure-devops.ts
│   │   │   ├── docx-parser.ts
│   │   │   ├── pdf-parser.ts
│   │   │   ├── txt-parser.ts
│   │   │   └── index.ts
│   │   ├── test-case-generator
│   │   │   ├── edge-cases.ts
│   │   │   ├── negative-cases.ts
│   │   │   ├── positive-cases.ts
│   │   │   └── index.ts
│   │   ├── test-plan-generator.ts
│   │   └── index.ts
│   ├── utils
│   │   ├── file-upload.ts
│   │   ├── formatters
│   │   │   ├── excel-formatter.ts
│   │   │   ├── json-formatter.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── routes
│   │   └── index.ts
│   ├── controllers
│   │   └── index.ts
│   └── types
│       └── index.ts
├── public
│   └── uploads
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd ai-test-planner
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Create a `.env` file based on `.env.example`:
   ```
   cp .env.example .env
   ```
5. Update the `.env` file with your configuration values.

## Usage

### Development Mode

1. Start the application:
   ```
   npm run dev
   ```
2. The API server will be available at `http://localhost:3001`
3. Health check endpoint: `http://localhost:3001/health`

### Production Mode

1. Build the application:
   ```
   npm run build
   ```
2. Start the production server:
   ```
   npm start
   ```

## API Endpoints

- `POST /api/upload` - Upload a requirements file (.docx, .pdf, .txt)
- `POST /api/export/excel` - Export test cases to Excel format
- `POST /api/export/json` - Export test cases to JSON format
- `GET /health` - Health check endpoint

## Production Deployment

### Security Considerations

1. **Environment Variables**: Never commit `.env` files. Use secure secret management in production.
2. **CORS Configuration**: Set `CORS_ORIGIN` to your frontend domain in production (not `*`).
3. **File Upload Limits**: The current limit is 10MB per file. Adjust in `file-upload.ts` if needed.
4. **Rate Limiting**: Default is 100 requests per 15 minutes per IP. Adjust in `app.ts` if needed.

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure `CORS_ORIGIN` to your frontend URL
- [ ] Set up Azure DevOps PAT if using Azure DevOps integration
- [ ] Configure proper logging (consider using Winston or similar)
- [ ] Set up process manager (PM2, systemd, etc.)
- [ ] Configure reverse proxy (nginx, Apache, etc.)
- [ ] Set up SSL/TLS certificates
- [ ] Configure file cleanup job (cron job for old uploads)
- [ ] Set up monitoring and alerting
- [ ] Review and adjust rate limiting settings
- [ ] Test graceful shutdown behavior

### Docker Deployment (Optional)

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

## Security Features

- ✅ Helmet.js for HTTP security headers
- ✅ Rate limiting to prevent abuse
- ✅ File type validation
- ✅ Path traversal protection
- ✅ File size limits
- ✅ Automatic file cleanup after processing
- ✅ Input sanitization
- ✅ CORS configuration

## Error Handling

The application includes comprehensive error handling:
- Validation errors return 400 status
- Server errors return 500 status
- Detailed error messages in development
- Generic error messages in production
- Request ID tracking for debugging

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for details.