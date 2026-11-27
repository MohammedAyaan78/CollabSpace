import { Router } from 'express';
import {
  getUserWorkspaces,
  getWorkspaceById,
  createWorkspace,
  updateWorkspace,
  inviteMember,
  updateMemberRole,
  removeMember,
  createWorkspaceSchema,
  updateWorkspaceSchema,
  inviteMemberSchema,
} from '../controllers/workspaceController';
import { requireAuth } from '../middleware/auth';
import { checkWorkspaceAccess } from '../middleware/permissions';
import { validateBody } from '../middleware/validate';

const router = Router();

router.use(requireAuth);

router.get('/', getUserWorkspaces);
router.post('/', validateBody(createWorkspaceSchema), createWorkspace);
router.get('/:id', getWorkspaceById);
router.put('/:id', checkWorkspaceAccess('ADMIN'), validateBody(updateWorkspaceSchema), updateWorkspace);
router.post('/:id/invite', checkWorkspaceAccess('ADMIN'), validateBody(inviteMemberSchema), inviteMember);
router.put('/:id/members/:memberId', checkWorkspaceAccess('ADMIN'), updateMemberRole);
router.delete('/:id/members/:memberId', checkWorkspaceAccess('ADMIN'), removeMember);

export default router;

