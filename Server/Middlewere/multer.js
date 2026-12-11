import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadsDir = path.join(process.cwd(), 'uploads');
const privateKycDir = path.join(process.cwd(), 'private_uploads', 'kyc');

const makeStorage = (dir) =>
    multer.diskStorage({
        destination: (_req, _file, cb) => {
            try {
                if (!fs.existsSync(dir)) {
                    fs.mkdirSync(dir, { recursive: true });
                }
                cb(null, dir);
            } catch (err) {
                cb(err);
            }
        },
        filename: (_req, file, cb) => {
            const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
            const ext = path.extname(file.originalname).toLowerCase();
            cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
    });

const imageFileFilter = (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'];
    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPG, PNG, WebP, or AVIF image files are allowed.'), false);
    }
};

const kycFileFilter = (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPG, PNG, WebP, or PDF documents are allowed for KYC.'), false);
    }
};

const upload = multer({
    storage: makeStorage(uploadsDir),
    fileFilter: imageFileFilter,
    limits: { fileSize: 5 * 1024 * 1024, files: 5 },
});

export const kycUpload = multer({
    storage: makeStorage(privateKycDir),
    fileFilter: kycFileFilter,
    limits: { fileSize: 5 * 1024 * 1024, files: 5 },
});

export default upload;
