const express = require('express');
const postController = require('../controllers/postController');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/feed', postController.feed);
router.get('/groups', postController.groupPosts);
router.get('/search', postController.search);
router.post('/', postController.create);
router.get('/', postController.list);
router.get('/:id', postController.getById);
router.put('/:id', postController.update);
router.delete('/:id', postController.remove);

module.exports = router;
