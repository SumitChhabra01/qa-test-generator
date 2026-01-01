import * as fs from 'fs';
import * as path from 'path';

// pdf-parse doesn't have proper TypeScript types, so we use require
const pdfParse = require('pdf-parse');

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

/**
 * Validates the file path and checks if it's a valid PDF file
 */
function validateFilePath(filePath: string): void {
    if (!filePath || typeof filePath !== 'string') {
        throw new Error('Invalid file path provided');
    }

    // Check for path traversal attempts
    const normalizedPath = path.normalize(filePath);
    if (normalizedPath.includes('..')) {
        throw new Error('Invalid file path: path traversal detected');
    }

    // Verify file extension
    const ext = path.extname(filePath).toLowerCase();
    if (ext !== '.pdf') {
        throw new Error('File is not a PDF');
    }
}

/**
 * Parses a PDF file and extracts text requirements
 * @param filePath - Path to the PDF file
 * @returns Array of requirement strings extracted from the PDF
 * @throws Error if file cannot be read or parsed
 */
export async function parsePdf(filePath: string): Promise<string[]> {
    validateFilePath(filePath);

    let dataBuffer: Buffer;
    
    try {
        // Check if file exists
        await fs.promises.access(filePath, fs.constants.F_OK);
        
        // Get file stats to check size
        const stats = await fs.promises.stat(filePath);
        if (stats.size > MAX_FILE_SIZE) {
            throw new Error(`File size (${stats.size} bytes) exceeds maximum allowed size (${MAX_FILE_SIZE} bytes)`);
        }

        dataBuffer = await fs.promises.readFile(filePath);
    } catch (error) {
        if (error instanceof Error) {
            if (error.message.includes('ENOENT')) {
                throw new Error('PDF file not found');
            }
            throw new Error(`Failed to read PDF file: ${error.message}`);
        }
        throw new Error('Failed to read PDF file: Unknown error');
    }

    try {
        const data = await pdfParse(dataBuffer);
        
        if (!data || !data.text) {
            throw new Error('PDF file appears to be empty or corrupted');
        }

        const text = data.text.trim();
        
        if (text.length === 0) {
            throw new Error('PDF file contains no extractable text');
        }

        // Split by newlines and filter empty lines
        const requirements = text
            .split('\n')
            .map((line: string) => line.trim())
            .filter((line: string) => line.length > 0);

        if (requirements.length === 0) {
            throw new Error('No requirements found in PDF file');
        }

        return requirements;
    } catch (error) {
        if (error instanceof Error) {
            // Preserve original error message if it's already descriptive
            if (error.message.includes('PDF') || error.message.includes('empty') || error.message.includes('corrupted')) {
                throw error;
            }
            throw new Error(`Error parsing PDF file: ${error.message}`);
        }
        throw new Error('Error parsing PDF file: Unknown error occurred');
    }
}