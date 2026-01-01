import { parseDocx } from './docx-parser';
import { parsePdf } from './pdf-parser';
import { parseTxt } from './txt-parser';
import { fetchUserStories, parseRequirementsFromUserStories } from './azure-devops';
import { extractRequirementsWithAI } from '../ai-requirement-extractor';
import { Requirement } from '../../types';
import * as path from 'path';
import * as fs from 'fs';

export {
  parseDocx,
  parsePdf,
  parseTxt,
  fetchUserStories,
  parseRequirementsFromUserStories,
};

/**
 * Validates the uploaded file
 */
function validateFile(file: Express.Multer.File): void {
    if (!file) {
        throw new Error('No file provided');
    }

    if (!file.path) {
        throw new Error('File path is missing');
    }

    if (!file.originalname) {
        throw new Error('File original name is missing');
    }

    const fileExtension = path.extname(file.originalname).toLowerCase();
    const allowedExtensions = ['.docx', '.pdf', '.txt'];
    
    if (!allowedExtensions.includes(fileExtension)) {
        throw new Error(`Unsupported file type: ${fileExtension}. Allowed types: ${allowedExtensions.join(', ')}`);
    }
}

/**
 * Parses requirements from an uploaded file using AI
 * @param file - Multer file object
 * @returns Array of Requirement objects
 * @throws Error if file cannot be parsed
 */
export async function parseRequirements(file: Express.Multer.File): Promise<Requirement[]> {
    validateFile(file);

    const filePath = file.path;
    const fileExtension = path.extname(file.originalname).toLowerCase();
    let documentText = '';

    try {
        // Extract full text from file
        switch (fileExtension) {
            case '.docx': {
                const textLines = await parseDocx(filePath);
                documentText = textLines.join('\n');
                break;
            }
            case '.pdf': {
                const textLines = await parsePdf(filePath);
                documentText = textLines.join('\n');
                break;
            }
            case '.txt': {
                documentText = await fs.promises.readFile(filePath, 'utf-8');
                break;
            }
            default:
                throw new Error(`Unsupported file type: ${fileExtension}`);
        }

        if (!documentText || documentText.trim().length === 0) {
            throw new Error('No text could be extracted from the file');
        }

        // Use AI to intelligently extract requirements
        const requirements = await extractRequirementsWithAI(documentText);

        if (requirements.length === 0) {
            throw new Error('No valid requirements could be extracted from the file');
        }

        return requirements;
    } catch (error) {
        if (error instanceof Error) {
            // Preserve original error message if it's already descriptive
            if (error.message.includes('Failed to parse') || 
                error.message.includes('Unsupported') || 
                error.message.includes('not found') ||
                error.message.includes('empty') ||
                error.message.includes('corrupted')) {
                throw error;
            }
            throw new Error(`Failed to parse requirements: ${error.message}`);
        }
        throw new Error('Failed to parse requirements: Unknown error occurred');
    }
}