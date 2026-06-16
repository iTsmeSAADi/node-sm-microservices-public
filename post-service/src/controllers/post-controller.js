const logger = require("../utils/logger");
const validatePost = require("../utils/validation");
const PostModal = require("../models/Post");
const { publishEvent } = require("../utils/rabbitmq");

const createPost = async (req, res) => {
  logger.info(`CreatePost path hit`);
  try {
    const { error } = validatePost(req.body);
    if (error) {
      logger.error(`Error while validating post`, error.details[0].message);
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { content, mediaIds } = req.body;
    const user = req.user.userId;

    const newPost = new PostModal({
      content,
      mediaIds: mediaIds || [],
      user,
    });

    await newPost.save();

    const cachedKeys = await req.redisClient.keys("posts:*");
    if (cachedKeys.length > 0) {
      await req.redisClient.del(cachedKeys);
    }

      await publishEvent('post.created', {
      postId: newPost._id.toString(),
      userId: req.user.userId,
      content: newPost.content,
      createdAt: newPost.createdAt
    })

    logger.info(`New post created successfully`, newPost._id);

    res.status(201).json({
      success: true,
      message: `new post created`,
    });
  } catch (error) {
    logger.error(`Error while creating a new post`, error);
    res
      .status(500)
      .json({ success: false, message: `error while creating a new post` });
  }
};

const getAllPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit; // starting index according to the page and limit

    // create a cache key to save data into the redis client for faster loads
    const cacheKey = `posts:${page}:${limit}`;

    // check if posts already exist in redis client cache
    const cachedPosts = await req.redisClient.get(cacheKey);

    // if cached posts exist then return them to the user immediatly

    if (cachedPosts) {
      return res.status(200).json({
        success: true,
        message: `All posts fetched`,
        result: JSON.parse(cachedPosts),
      });
    }
    const [posts, total] = await Promise.all([
      PostModal.find().sort({ createdAt: -1 }).limit(limit).skip(skip),
      PostModal.countDocuments(),
    ]);
    const result = {
      posts,
      pages: Math.ceil(total / limit),
      currentPage: page,
      totalPosts: total,
    };

    await req.redisClient.setex(cacheKey, 300, JSON.stringify(result));

    res.status(200).json({
      success: true,
      message: `posts fetched`,
      result,
    });
  } catch (error) {
    logger.error(`An error occured while fetching posts list`, error.stack);
    res.status(500).json({
      success: false,
      message: `internal server error`,
    });
  }
};

const getSinglePost = async (req, res) => {
  try {
    const postId = req.params.id || req.body.id;
    if (!postId) {
      logger.warn(`Post id not sent in params`);
      return res.status(400).json({
        success: false,
        message: "post id is required",
      });
    }

    const cacheKey = `post:${postId}`;
    const cachedPost = await req.redisClient.get(cacheKey);

    if (cachedPost) {
      return res.status(200).json({
        success: true,
        message: `post fetched`,
        post: JSON.parse(cachedPost),
      });
    }

    const post = await PostModal.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "post not found",
      });
    }

    await req.redisClient.setex(cacheKey, 3600, JSON.stringify(post));

    return res.status(200).json({
      success: true,
      message: `post fetched`,
      post: post,
    });
  } catch (error) {
    logger.error(`An error occured while fetching single post`, error.stack);
    res.status(500).json({
      success: false,
      message: `internal server error`,
    });
  }
};

const deletePost = async (req, res) => {
  try {
    const postId = req.params.id || req.body.id;
    if (!postId) {
      logger.warn(`Post id not sent in params`);
      return res.status(400).json({
        success: false,
        message: "post id is required",
      });
    }

    const post = await PostModal.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "post not found",
      });
    }

    await PostModal.findByIdAndDelete(postId);

      await publishEvent('post.deleted', {
      postId: post._id.toString(),
      userId: req.user.userId,
      mediaIds: post.mediaIds
    })

        const cachedKeys = await req.redisClient.keys("posts:*");
    if (cachedKeys.length > 0) {
      await req.redisClient.del(cachedKeys);
    }

    await req.redisClient.del(`post:${postId}`);

    return res.status(200).json({
      success: true,
      message: `post deleted`,
      post: post,
    });
  } catch (error) {
    logger.error(`An error occured while deleting the post`, error.stack);
    res.status(500).json({
      success: false,
      message: `internal server error`,
    });
  }
};

module.exports = { createPost, getAllPosts, getSinglePost, deletePost };
