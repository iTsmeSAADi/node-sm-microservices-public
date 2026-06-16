const Joi = require("joi");

const validatePost = (post) => {
  const schema = Joi.object({
    content: Joi.string().min(3).max(500).required(),
    mediaIds: Joi.array()
  });
  return schema.validate(post);
};


module.exports = validatePost;