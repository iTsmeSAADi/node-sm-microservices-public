const express = require('express');
const verifyUser = require('../middlewares/authMiddleware');
const { searchPostController } = require('../controllers/search-controller');

const router = express.Router()

router.use(verifyUser)

router.get('/posts', searchPostController)

module.exports = router;