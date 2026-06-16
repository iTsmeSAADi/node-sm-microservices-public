const logger = require("../utils/logger");
const MediaModel = require('../models/Media');
const { deleteFromCloudinary } = require("../utils/cloudinary");
const handlePostDeleted = async (event) => {
    const {postId, mediaIds} = event
    try {
        const mediaS = await MediaModel.find({_id: {$in: mediaIds }}) // find in relevance to each media id

        for(let media of mediaS) {
            await deleteFromCloudinary(media.publicId) // delete from cloudinary based on public ids
            await MediaModel.findByIdAndDelete(media._id)
        }

        logger.info(`Deleted media: ${event.mediaIds} for post: ${postId}`)
    } catch (error) {
        logger.error(`Media deletion error ${error}`)
        process.exit(1)
    }
}

module.exports = handlePostDeleted;