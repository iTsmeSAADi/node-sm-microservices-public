const cloudinary = require('cloudinary').v2
const logger = require('../utils/logger')

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        const uploadSteam = cloudinary.uploader.upload_stream({
            resource_type: 'auto'
        }, (error, result) => {
            if(error) {
                reject(error)
            }
            else {
                resolve(result)
            }
        })

        uploadSteam.end(file.buffer)
    })
}

const deleteFromCloudinary = async (publicId) => {
try {
    const result = await cloudinary.uploader.destroy(publicId)
    logger.info(`Media deleted from cloudinary storage ${result}`)
    return result
} catch (error) {
    logger.error(`Error deleting cloudinary resource ${error}`)
    throw error
}
}


module.exports = {uploadToCloudinary, deleteFromCloudinary}