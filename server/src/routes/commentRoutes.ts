import { Router } from 'express';
import {
  getDocumentComments,
  createComment,
  replyComment,
  toggleResolveComment,
  deleteComment,
  createCommentSchema,
  createReplySchema,
} from '../controllers/commentController';
import { requireAuth } from '../middleware/auth';
import { checkDocumentPermission } from '../middleware/permissions';
import { validateBody } from '../middleware/validate';

const router = Router();

router.use(requireAuth);

router.get('/document/:documentId', checkDocumentPermission('VIEW'), getDocumentComments);
router.post('/document/:documentId', checkDocumentPermission('COMMENT'), validateBody(createCommentSchema), createComment);
router.post('/:commentId/reply', validateBody(createReplySchema), replyComment);
router.patch('/:commentId/resolve', toggleResolveComment);
router.delete('/:commentId', deleteComment);

export default router;

