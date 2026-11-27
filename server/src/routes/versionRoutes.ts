import { Router } from 'express';
import {
  getDocumentVersions,
  createVersionSnapshot,
  restoreVersion,
  createVersionSchema,
} from '../controllers/versionController';
import { requireAuth } from '../middleware/auth';
import { checkDocumentPermission } from '../middleware/permissions';
import { validateBody } from '../middleware/validate';

const router = Router();

router.use(requireAuth);

router.get('/document/:documentId', checkDocumentPermission('VIEW'), getDocumentVersions);
router.post('/document/:documentId', checkDocumentPermission('EDIT'), validateBody(createVersionSchema), createVersionSnapshot);
router.post('/document/:documentId/restore/:versionId', checkDocumentPermission('EDIT'), restoreVersion);

export default router;

