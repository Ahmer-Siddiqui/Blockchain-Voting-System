import {
  saveFileThroughExpressUpload,
  deleteFileThroughExpressUpload
} from './expressFileUpload.js';
import { saveFileToS3Bucket, deleteFileFromS3Bucket } from './s3Bucket.js';
import env from '../../config/env.js';

const mode = env('NODE_ENV');

const saveFile = async ({ file, fileDirname, isPublic, allowedTypes }) => {
  try {
    if (!file || !fileDirname) {
      throw new Error('Must provide file and file directory both!');
    }

    const { name, data: buffer, mimetype } = file;

    let uploaded;
    if (mode === 'prod' || mode === 'stage') {
      uploaded = await saveFileToS3Bucket({
        name,
        buffer,
        mimetype,
        isPublic,
        fileDirname,
        allowedTypes
      });
    } else if (mode === 'dev') {
      uploaded = saveFileThroughExpressUpload({
        file,
        fileDirname,
        allowedTypes
      });
    } else {
      return { success: false, error: 'Specify storage mode e.g. s3, express-fileupload etc.' };
    }

    return uploaded;
  } catch (error) {
    console.log('error:', error);
    return { success: false, error: error.message };
  }
};

const deleteFile = async ({ fileUrl, fileDirname, isPublic }) => {
  try {
    if (!fileUrl || !fileDirname || !isPublic) {
      throw new Error('Must provide file and file directory both!');
    }

    const urlObj = new URL(fileUrl);
    const pathSegments = urlObj.pathname.split('/');
    const fileName = pathSegments.pop();

    let deleted;
    if (mode !== 'dev') {
      deleted = await deleteFileFromS3Bucket({ fileName, isPublic, fileDirname });
    } else {
      deleted = deleteFileThroughExpressUpload({ fileName, fileDirname });
    }

    return deleted;
  } catch (error) {
    console.log('error:', error);
    return { success: false, error: error.message };
  }
};

export { saveFile, deleteFile };
