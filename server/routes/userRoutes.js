const express = require('express');
const userController = require('../controllers/userController');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', userController.list);
router.get('/search', userController.search);
router.get('/:id', userController.getById);
router.put('/:id', userController.update);
router.delete('/:id', userController.remove);
router.post('/friends/:friendId', userController.addFriend);

module.exports = router;
