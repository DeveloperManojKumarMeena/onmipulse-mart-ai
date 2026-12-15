const ImageKit = require("imagekit");
const { randomUUID } = require("node:crypto");

const imagekit = new ImageKit({
    publicKey: process.env.publicKey,
    privateKey: process.env.privateKey,
    urlEndpoint: process.env.urlEndpoint
});

const uploadFileFnc = (files) => {

    if (!Array.isArray(files) || files.length === 0) {
        throw new Error("No images provided");
    }

    return Promise.all(
        files.map((file) => {
            return imagekit.upload({
                file: file.buffer,
                fileName: `${randomUUID()}-${file.originalname}`,
                folder: "/products-images"
            });
        })
    );

};



const uploadProductFnc = async (req, res, next) => {
    try {

        if (!req.files?.length) {
            return res.status(400).json({
                message: "Images are required"
            });
        }

        const images = await uploadFileFnc(req.files);

        req.imageData = images;
       
        next()

    } catch (error) {
        
    console.log({
        message: error.message,
        code: error.code,
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        cause: error.cause?.message
    });
        next(error);
    }
};

const deleteImages = async (fileIds) => {
    try {
        console.log(`fileIds : ${fileIds}`)
        if (!Array.isArray(fileIds) || fileIds.length === 0) {
            throw new Error("Valid fileIds array is required");
        }

        const result = await imagekit.bulkDeleteFiles(fileIds);

        return result;

    } catch (error) {

        console.error("ImageKit deletion error:", error.message);

        throw error;
    }
};

module.exports = { uploadFileFnc,uploadProductFnc ,deleteImages};