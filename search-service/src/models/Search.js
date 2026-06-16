const mongoose = require('mongoose')

const SearchSchema = new mongoose.Schema({
postId: {type: String, required: true, unique: true},
userId: {type: String, required: true, index: true},
content: {type: String, required: true},
createdAt: {type: Date, required: true}
}, {timestamps: true})

SearchSchema.index({content: 'text'})
SearchSchema.index({createdAt: -1})

const SearchModel = mongoose.model('Search', SearchSchema)

module.exports = SearchModel;