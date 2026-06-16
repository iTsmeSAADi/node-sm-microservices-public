const mongoose = require('mongoose')

const PostSchema = new mongoose.Schema({
    user: {
        required: true,
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    content: {
        type: String,
        required: true
    },
    mediaIds: [
        {
            type: String
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {timestamps: true})

PostSchema.index({content: 'text'})

const PostModel = mongoose.model('Post', PostSchema)

module.exports = PostModel;