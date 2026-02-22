// import multer from "multer";

// const storage = multer.diskStorage({})
// const upload = multer({ storage })

// export default upload;

import multer from "multer";
import path from "path";
import fs from "fs";

// Ensure the 'uploads' directory exists
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads'); // Files will be saved in the 'uploads' folder
    },
    filename: function (req, file, cb) {
        // Create a unique filename: timestamp + original name
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // Optional: limit to 5MB
});

export default upload;