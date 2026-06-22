const express = require('express');
const messageController = require('../controllers/messageController');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/conversations', messageController.conversations);
router.get('/:userId', messageController.history);

module.exports = router;
