const multer = require("multer");
const path = require("path");
const fs = require("fs");
class FileUploader {
    constructor({
        folderName = "uploads",
        supportedFiles = ["image/png", "image/jpeg", "image/jpg"],
        fileSize = 5 * 1024 * 1024,
    }) {
        this.folderName = folderName;
        this.supportedFiles = supportedFiles;
        this.fileSize = fileSize;
        // create folder name if not exists
        if (!fs.existsSync(this.folderName)) {
            fs.mkdirSync(this.folderName, { recursive: true });
        }
    }
    storage() {
        return multer.diskStorage({
            destination: (req, file, cb) => {
                cb(null, this.folderName);
            },
            filename: (req, file, cb) => {
                const uniqueSuffix =
                    Date.now() + "-" + path.extname(file.originalname);
                console.log('this log in file uploader ',uniqueSuffix);
                
                cb(null, uniqueSuffix);
            },
        });
    }
    fileFilter() {
        return (req, file, cb) => {
            if (this.supportedFiles.includes(file.mimetype)) {
                cb(null, true);
            } else {
                req.fileValidationError = `Unsupported file format. Supported formats: ${this.supportedFiles.join(
                    ", "
                )}`;
                cb(null, false);
            }
        };
    }
    upload() {
        return multer({
            storage: this.storage(),
            fileFilter: this.fileFilter(),
            limits: {
                fileSize: this.fileSize,
            },
        });
    }
}
// Export class itself so we can instantiate it in routes
module.exports = FileUploader;