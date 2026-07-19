// Cloudinary configuration stub
// Replace with actual Cloudinary credentials when ready

const CLOUDINARY_URL = process.env.CLOUDINARY_URL;

export const uploadToCloudinary = async (fileBuffer, folder) => {
    // If no Cloudinary URL configured, return a local path fallback
    if (!CLOUDINARY_URL) {
        return { url: `/uploads/${folder}/${Date.now()}-placeholder` };
    }

    // TODO: Implement actual Cloudinary upload
    // const cloudinary = require('cloudinary').v2;
    // return await cloudinary.uploader.upload(fileBuffer, { folder });
    throw new Error("Cloudinary not configured. Set CLOUDINARY_URL in .env");
};

export const deleteFromCloudinary = async (url) => {
    if (!CLOUDINARY_URL) return;
    // TODO: Implement actual Cloudinary delete
    // const cloudinary = require('cloudinary').v2;
    // const publicId = url.split('/').pop().split('.')[0];
    // await cloudinary.uploader.destroy(publicId);
};
