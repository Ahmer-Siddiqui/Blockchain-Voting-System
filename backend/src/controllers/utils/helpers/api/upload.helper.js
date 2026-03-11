import { saveFile } from '../../../../utils/storageHandler/index.js';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export const uploadFileHelper = async ({ file, fileDirname, isPublic = true }) => {
  try {
    if (!file) {
      throw new Error('File is required.');
    }
    
    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      throw new Error('File size must be ≤ 2 MB.');
    }
    
    // Validate file type (only images)
    if (!SUPPORTED_IMAGE_TYPES.includes(file.mimetype)) {
      throw new Error('Unsupported file format. Allowed: jpeg, png, gif, webp.');
    }
  
    // Save file (local or S3 depending on environment)
    const uploaded = await saveFile({
      file,
      fileDirname,
      isPublic,
      allowedTypes: 'image'
    });
  
    if (!uploaded.success) {
      throw new Error(uploaded.error || 'File upload failed');
    }
  
    return uploaded;
  } catch (error) {
    console.log(error);
    return { success: false, error: error.message}
    
  }
};
