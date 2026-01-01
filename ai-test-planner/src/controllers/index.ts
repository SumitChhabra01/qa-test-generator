import { Request, Response } from 'express';
import { parseRequirements } from '../services/requirement-parser';
import { generateTestPlan } from '../services/test-plan-generator';
import { generateTestCases } from '../services/test-case-generator';
import { cleanupUploadedFile } from '../utils/file-upload';

export const handleFileUpload = async (req: Request, res: Response): Promise<void> => {
    const file = req.file;
    
    try {
        if (!file) {
            res.status(400).json({ message: 'No file uploaded.' });
            return;
        }

        const requirements = await parseRequirements(file);
        const testPlan = generateTestPlan(requirements, 1);
        const testCases = generateTestCases(requirements);

        res.status(200).json({ testPlan, testCases });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Error processing the file.';
        console.error('Error in handleFileUpload:', error);
        res.status(500).json({ message: errorMessage });
    } finally {
        // Clean up uploaded file after processing
        await cleanupUploadedFile(file);
    }
};

export const handleGetTestPlan = (_req: Request, res: Response) => {
    res.status(501).json({ message: 'Not implemented yet' });
};

export const handleGetTestCases = (_req: Request, res: Response) => {
    res.status(501).json({ message: 'Not implemented yet' });
};