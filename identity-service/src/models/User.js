const mongoose = require('mongoose')
const argon2 = require('argon2')

const UserSchema = new mongoose.Schema({
    username: {type: String, required: true, trim: true, unique: true},
    email: {type: String, required: true, trim: true, unique: true, lowercase: true},
    password: {type: String, required: true},
    createdAt: {type: Date, default: Date.now}
}, {timestamps: true})

UserSchema.pre('save', async function(next) {
    try {
        if(this.isModified('password')) {
            this.password = await argon2.hash(this.password)
        }
    } catch (error) {
        return next(error)
    }
})

UserSchema.methods.comparePassword = async function(password) {
    try {
        return await argon2.verify(this.password, password);
    } catch (error) {
        throw error
    }
}

// define index for special cases - i-e incase of search by username
UserSchema.index({ username: 'text' })

const UserModal = mongoose.model('User', UserSchema)

module.exports = UserModal;