import * as fs from 'fs';
import * as path from 'path';
import * as mammoth from 'mammoth';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

/**
 * Validates the file path and checks if it's a valid DOCX file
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
    if (ext !== '.docx') {
        throw new Error('File is not a DOCX file');
    }
}

/**
 * Parses a DOCX file and extracts text requirements
 * @param filePath - Path to the DOCX file
 * @returns Array of requirement strings extracted from the DOCX
 * @throws Error if file cannot be read or parsed
 */
export const parseDocx = async (filePath: string): Promise<string[]> => {
    validateFilePath(filePath);

    try {
        // Check if file exists
        await fs.promises.access(filePath, fs.constants.F_OK);
        
        // Get file stats to check size
        const stats = await fs.promises.stat(filePath);
        if (stats.size > MAX_FILE_SIZE) {
            throw new Error(`File size (${stats.size} bytes) exceeds maximum allowed size (${MAX_FILE_SIZE} bytes)`);
        }

        const data = await mammoth.extractRawText({ path: filePath });
        
        if (!data || !data.value) {
            throw new Error('DOCX file appears to be empty or corrupted');
        }

        const text = data.value.trim();
        
        if (text.length === 0) {
            throw new Error('DOCX file contains no extractable text');
        }

        const requirements = text
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0);

        if (requirements.length === 0) {
            throw new Error('No requirements found in DOCX file');
        }

        return requirements;
    } catch (error) {
        if (error instanceof Error) {
            // Preserve original error message if it's already descriptive
            if (error.message.includes('DOCX') || error.message.includes('empty') || error.message.includes('corrupted') || error.message.includes('path traversal')) {
                throw error;
            }
            throw new Error(`Error parsing DOCX file: ${error.message}`);
        }
        throw new Error('Error parsing DOCX file: Unknown error occurred');
    }
};