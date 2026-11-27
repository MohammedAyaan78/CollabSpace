import { Router } from 'express';
import {
  getWorkspaceDocuments,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
  duplicateDocument,
  setDocumentPermission,
  removeDocumentPermission,
  createDocumentSchema,
  updateDocumentSchema,
  setPermissionSchema,
} from '../controllers/documentController';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { checkDocumentPermission, checkWorkspaceAccess } from '../middleware/permissions';
import { validateBody } from '../middleware/validate';

const router = Router();

// Workspace document listing
router.get('/workspace/:workspaceId', requireAuth, checkWorkspaceAccess(), getWorkspaceDocuments);

// Document CRUD
router.post('/', requireAuth, validateBody(createDocumentSchema), createDocument);
router.get('/:id', optionalAuth, checkDocumentPermission('VIEW'), getDocumentById);
router.patch('/:id', requireAuth, checkDocumentPermission('EDIT'), validateBody(updateDocumentSchema), updateDocument);
router.delete('/:id', requireAuth, checkDocumentPermission('EDIT'), deleteDocument);
router.post('/:id/duplicate', requireAuth, checkDocumentPermission('VIEW'), duplicateDocument);

// Permissions management
router.post('/:id/permissions', requireAuth, checkDocumentPermission('EDIT'), validateBody(setPermissionSchema), setDocumentPermission);
router.delete('/:id/permissions/:userId', requireAuth, checkDocumentPermission('EDIT'), removeDocumentPermission);

export default router;

