// tagRoutes.js - Tag API routes.
import express from 'express';
import { createTag, getTags, getTagById, updateTag, deleteTag } from '../controllers/tagController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getTags).post(createTag);
router.route('/:id').get(getTagById).put(updateTag).delete(deleteTag);

export default router;
