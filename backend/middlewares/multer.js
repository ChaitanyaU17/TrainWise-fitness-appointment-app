import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
    filename: function (req, file, callback) {
        const safeExt = path.extname(file.originalname).toLowerCase();
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        callback(null, `${uniqueSuffix}${safeExt}`);
    }
});

const fileFilter = (req, file, callback) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
        callback(null, true);
    } else {
        callback(new Error('Only image files are allowed'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
});

export default upload;