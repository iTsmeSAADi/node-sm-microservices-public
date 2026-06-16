const Joi = require('joi')

const validateRegistration = (body) => {
    const schema = Joi.object({
        username: Joi.string().min(3).max(50).required(),
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required()
    })
    return schema.validate(body)
}

const validateLogin = (body) => {
    const schema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required()
    })
    return schema.validate(body)
}

module.exports = {
    validateRegistration,
    validateLogin
};