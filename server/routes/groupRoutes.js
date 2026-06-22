const express = require('express');
const groupController = require('../controllers/groupController');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.post('/', groupController.create);
router.get('/', groupController.list);
router.get('/mine', groupController.myGroups);
router.get('/admin/pending', groupController.adminPendingAll);
router.get('/search', groupController.search);
router.get('/:id', groupController.getById);
router.put('/:id', groupController.update);
router.delete('/:id', groupController.remove);
router.post('/:id/join', groupController.requestJoin);
router.get('/:id/pending', groupController.pendingRequests);
router.post('/:id/approve/:userId', groupController.approveMember);
router.post('/:id/reject/:userId', groupController.rejectMember);

module.exports = router;
