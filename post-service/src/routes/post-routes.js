const express = require('express')
const {createPost, getAllPosts, getSinglePost, deletePost} = require('../controllers/post-controller');
const authenticateUser = require('../middlewares/authenticateUser');
const rateLimitRoutes = require('../middlewares/rateLimitPost');

const router = express.Router()

router.use(authenticateUser)
router.post('/create', rateLimitRoutes, createPost)
router.get('/list', getAllPosts)
router.get('/post/:id', getSinglePost)
router.delete('/post/:id', deletePost)

module.exports = router;