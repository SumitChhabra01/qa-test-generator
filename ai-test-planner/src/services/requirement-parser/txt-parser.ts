import * as fs from 'fs';
import * as path from 'path';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB for text files

/**
 * Validates the file path and checks if it's a valid TXT file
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
    if (ext !== '.txt') {
        throw new Error('File is not a TXT file');
    }
}

/**
 * Parses a TXT file and extracts text requirements
 * @param filePath - Path to the TXT file
 * @returns Array of requirement strings extracted from the TXT file
 * @throws Error if file cannot be read or parsed
 */
export async function parseTxt(filePath: string): Promise<string[]> {
    validateFilePath(filePath);

    try {
        // Check if file exists
        await fs.promises.access(filePath, fs.constants.F_OK);
        
        // Get file stats to check size
        const stats = await fs.promises.stat(filePath);
        if (stats.size > MAX_FILE_SIZE) {
            throw new Error(`File size (${stats.size} bytes) exceeds maximum allowed size (${MAX_FILE_SIZE} bytes)`);
        }

        const fileContent = await fs.promises.readFile(filePath, 'utf-8');
        
        if (!fileContent || fileContent.trim().length === 0) {
            throw new Error('TXT file is empty');
        }

        const requirements: string[] = [];
        const lines = fileContent.split('\n');

        for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine) {
                requirements.push(trimmedLine);
            }
        }

        if (requirements.length === 0) {
            throw new Error('No requirements found in TXT file');
        }

        return requirements;
    } catch (error) {
        if (error instanceof Error) {
            // Preserve original error message if it's already descriptive
            if (error.message.includes('TXT') || error.message.includes('empty') || error.message.includes('path traversal') || error.message.includes('ENOENT')) {
                if (error.message.includes('ENOENT')) {
                    throw new Error('TXT file not found');
                }
                throw error;
            }
            throw new Error(`Error parsing TXT file: ${error.message}`);
        }
        throw new Error('Error parsing TXT file: Unknown error occurred');
    }
}