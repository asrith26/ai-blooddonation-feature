const express = require('express');
const router = express.Router();
const { sendMessage, getChatHistory } = require('../controllers/chatController');
const auth = require('../middleware/auth');

router.post('/message', auth, sendMessage);
router.get('/history', auth, getChatHistory);

module.exports = router;
