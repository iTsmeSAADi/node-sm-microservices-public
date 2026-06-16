const express = require('express')
const multer = require('multer')
const logger = require('../utils/logger')
const authenticateUser = require('../middlewares/authenticateUser')
const { createMedia, getMediaList } = require('../controllers/media-controller')


const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    }
}).single('file')

const router = express.Router()

router.post('/upload', authenticateUser, upload, createMedia)
router.get('/list', authenticateUser,  getMediaList)

module.exports = router;