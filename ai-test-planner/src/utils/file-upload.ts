import multer from 'multer';
import path from 'path';
import * as fs from 'fs';

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure storage for uploaded files
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    // Sanitize filename to prevent path traversal
    const sanitizedName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${uniqueSuffix}-${sanitizedName}`);
  },
});

// File filter to accept only specific file types
const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = ['.docx', '.pdf', '.txt'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    // Additional security: check MIME type if available
    const allowedMimeTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
    ];
    
    if (allowedTypes.includes(fileExtension)) {
        // If MIME type is provided, validate it
        if (file.mimetype && !allowedMimeTypes.includes(file.mimetype)) {
            cb(new Error(`File MIME type (${file.mimetype}) does not match file extension`));
            return;
        }
        cb(null, true);
    } else {
        cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`));
    }
};

// Initialize multer with the storage configuration
const upload = multer({ 
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
        files: 1 // Only allow single file upload
    }
});

// Export the upload middleware for use in routes
export const fileUpload = upload.single('file');
export const uploadFile = fileUpload; // Alias for compatibility

/**
 * Deletes a file from the filesystem
 * @param filePath - Path to the file to delete
 * @returns Promise that resolves when file is deleted
 */
export async function deleteFile(filePath: string): Promise<void> {
    try {
        if (filePath && fs.existsSync(filePath)) {
            await fs.promises.unlink(filePath);
        }
    } catch (error) {
        // Log error but don't throw - file cleanup is best effort
        console.error(`Failed to delete file ${filePath}:`, error);
    }
}

/**
 * Cleans up uploaded file after processing
 * Should be called in a finally block after file processing
 */
export async function cleanupUploadedFile(file: Express.Multer.File | undefined): Promise<void> {
    if (file && file.path) {
        await deleteFile(file.path);
    }
}