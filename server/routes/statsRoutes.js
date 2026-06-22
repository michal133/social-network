const express = require('express');
const statsController = require('../controllers/statsController');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/overview', statsController.overview);
router.get('/posts-per-group', statsController.postsPerGroup);
router.get('/posts-per-month', statsController.postsPerMonth);

module.exports = router;
