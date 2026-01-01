import { Router, Request, Response } from 'express';
import { uploadFile } from '../utils/file-upload';
import { parseRequirements } from '../services/requirement-parser';
import { generateTestPlan } from '../services/test-plan-generator';
import { formatTestCasesToExcel } from '../utils/formatters/excel-formatter';
import { formatTestCasesToJson } from '../utils/formatters/json-formatter';

const router = Router();

router.post('/upload', uploadFile, async (req: Request, res: Response): Promise<void> => {
    const file = req.file;
    
    try {
        if (!file) {
            res.status(400).json({ error: 'No file uploaded' });
            return;
        }

        // Parse requirements using AI
        const requirements = await parseRequirements(file);

        // Return only requirements - test plan will be generated after selection
        res.json({
            success: true,
            requirements
        });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to process file';
        console.error('Error processing file:', error);
        res.status(500).json({ error: errorMessage });
    }
    // Note: File cleanup is handled after test plan generation
});

// New endpoint to generate test plan from selected requirements
router.post('/generate-test-plan', async (req: Request, res: Response): Promise<void> => {
    try {
        const { requirements, teamSize } = req.body;

        if (!requirements || !Array.isArray(requirements) || requirements.length === 0) {
            res.status(400).json({ error: 'No requirements provided' });
            return;
        }

        const validatedTeamSize = teamSize ? parseInt(teamSize, 10) : 1;
        if (isNaN(validatedTeamSize) || validatedTeamSize < 1 || validatedTeamSize > 100) {
            res.status(400).json({ error: 'Team size must be a number between 1 and 100' });
            return;
        }

        const testPlan = generateTestPlan(requirements, validatedTeamSize);

        res.json({
            success: true,
            testPlan
        });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to generate test plan';
        console.error('Error generating test plan:', error);
        res.status(500).json({ error: errorMessage });
    }
});

router.post('/export/excel', async (req: Request, res: Response): Promise<void> => {
    try {
        const { testCases } = req.body;
        if (!testCases || !Array.isArray(testCases)) {
            res.status(400).json({ error: 'Invalid test cases data' });
            return;
        }

        if (testCases.length === 0) {
            res.status(400).json({ error: 'No test cases provided' });
            return;
        }

        const buffer = await formatTestCasesToExcel(testCases);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=test-cases.xlsx');
        res.setHeader('Content-Length', buffer.length.toString());
        res.send(buffer);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to export to Excel';
        console.error('Error exporting to Excel:', error);
        res.status(500).json({ error: errorMessage });
    }
});

router.post('/export/json', (req: Request, res: Response): void => {
    try {
        const { testCases } = req.body;
        if (!testCases || !Array.isArray(testCases)) {
            res.status(400).json({ error: 'Invalid test cases data' });
            return;
        }

        if (testCases.length === 0) {
            res.status(400).json({ error: 'No test cases provided' });
            return;
        }

        const json = formatTestCasesToJson(testCases);
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename=test-cases.json');
        res.setHeader('Content-Length', Buffer.byteLength(json, 'utf8').toString());
        res.send(json);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to export to JSON';
        console.error('Error exporting to JSON:', error);
        res.status(500).json({ error: errorMessage });
    }
});

export default router;