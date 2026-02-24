import type { Options as MulterOptions } from 'multer';

export const multerOptions: MulterOptions = {
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (
    _: any,
    file: Express.Multer.File,
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (!file.mimetype.match(/^image\/(jpeg|png|webp)$/)) {
      cb(new Error('Only image files (jpeg, png, webp) are allowed!'), false);
    } else {
      cb(null, true);
    }
  },
};
