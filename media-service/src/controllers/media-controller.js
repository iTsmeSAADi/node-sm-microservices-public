const MediaModel = require('../models/Media')
const { uploadToCloudinary } = require('../utils/cloudinary')
const logger = require('../utils/logger')

const createMedia = async (req, res) => {
    logger.info(`Create media route hit`)
    try {
        const file = req.file
        if(!file) {
            logger.error(`Attachment is required`)
            return res.status(400).json({
                success: false, 
                message: `attachment is required`
            })
        }     

        const {originalname, mimetype, buffer} = req.file
        const {userId} = req.user
        logger.info(`Attached file: ${originalname}, with mimetype ${mimetype} by user: ${userId}`)
        const cloudinaryResult = await uploadToCloudinary(file)
        logger.info(`Cloudinary upload successful`, cloudinaryResult.public_id)
        const newMedia = new MediaModel({
            publicId: cloudinaryResult.public_id,
            originalName: originalname,
            url: cloudinaryResult.secure_url,
            mimeType: mimetype,
            user: userId
        })

        await newMedia.save()

        logger.info(`New media created`, {mediaId: newMedia._id})
        res.status(201).json({
            success: false,
            message: `New media created`,
            mediaId: newMedia._id,
            url: newMedia.url
        })
        
    } catch (error) {
        logger.error(`An error occured while creating media`, error)
        res.status(500).json({
            success: false,
            message: `internal server error`
        })
    }
}

const getMediaList = async (req, res) => {
    try {
        const mediaList = await MediaModel.find().sort({createdAt: -1}).lean()
        return res.status(200).json({
            success: false,
            message: `media list fetched`,
            mediaList
        })
    } catch (error) {
        logger.error(`Could not get media list ${error}`)
        res.status(500).json({
            success: false, 
            message: `internal server error`
        })
    }
}

module.exports = {createMedia, getMediaList}