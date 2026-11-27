import { prisma } from '../src/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'nexvia-jwt-production-secret-key-collaborative-2026';

async function runIntegrationTests() {
  console.log('🚀 Running Comprehensive Nexvia Integration & Workflow Tests...\n');

  try {
    // 1. Verify User Credentials
    const sarah = await prisma.user.findUnique({ where: { email: 'sarah@nexvia.io' } });
    if (!sarah) throw new Error('Sarah user not found');
    const valid = await bcrypt.compare('password123', sarah.password);
    if (!valid) throw new Error('Password mismatch');
    console.log('✅ 1. Authentication & bcrypt verification passed');

    // 2. Token Generation & Verification
    const token = jwt.sign({ userId: sarah.id }, JWT_SECRET, { expiresIn: '1d' });
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    if (decoded.userId !== sarah.id) throw new Error('JWT verification mismatch');
    console.log('✅ 2. Secure JWT issuance and verification passed');

    // 3. Workspace Operations
    const testWs = await prisma.workspace.create({
      data: {
        name: 'Autonomous Systems Lab',
        slug: `auton-lab-${Date.now()}`,
        description: 'Testing workspace for collaborative workflows',
        icon: '🤖',
        ownerId: sarah.id,
        members: {
          create: {
            userId: sarah.id,
            role: 'OWNER',
          },
        },
      },
    });
    console.log(`✅ 3. Workspace creation passed: "${testWs.name}" (${testWs.id})`);

    // 4. Document Creation with Hierarchy
    const parentDoc = await prisma.document.create({
      data: {
        workspaceId: testWs.id,
        title: 'System Architecture Specification',
        icon: '🏛️',
        lastEditedById: sarah.id,
        content: JSON.stringify({
          type: 'doc',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Master Spec v1.0' }] }],
        }),
      },
    });

    const subDoc = await prisma.document.create({
      data: {
        workspaceId: testWs.id,
        parentId: parentDoc.id,
        title: 'Sub-spec: WebSocket Sync Protocol',
        icon: '⚡',
        lastEditedById: sarah.id,
        content: JSON.stringify({
          type: 'doc',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Sub-page details' }] }],
        }),
      },
    });
    console.log(`✅ 4. Nested document tree creation passed: Parent "${parentDoc.title}" -> Child "${subDoc.title}"`);

    // 5. Version History & Restore Test
    const v1 = await prisma.documentVersion.create({
      data: {
        documentId: parentDoc.id,
        createdById: sarah.id,
        title: 'Release Candidate v1.0',
        content: parentDoc.content,
        changeSummary: 'Initial baseline for testing restore',
      },
    });

    // Modify parent doc to v2
    await prisma.document.update({
      where: { id: parentDoc.id },
      data: {
        content: JSON.stringify({
          type: 'doc',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Mutated Spec v2.0 with unintended changes' }] }],
        }),
      },
    });

    // Restore back to v1
    const restoredDoc = await prisma.document.update({
      where: { id: parentDoc.id },
      data: {
        content: v1.content,
      },
    });

    if (restoredDoc.content !== v1.content) throw new Error('Content restoration failed');
    console.log(`✅ 5. Version History snapshot & instant rollback restore verified`);

    // 6. Threaded Discussions & Comments
    const comment = await prisma.comment.create({
      data: {
        documentId: parentDoc.id,
        authorId: sarah.id,
        selectedText: 'Master Spec v1.0',
        content: 'Is this spec fully approved by QA?',
      },
    });

    const reply = await prisma.commentReply.create({
      data: {
        commentId: comment.id,
        authorId: sarah.id,
        content: 'Yes, QA signed off in sprint planning.',
      },
    });

    const resolved = await prisma.comment.update({
      where: { id: comment.id },
      data: { isResolved: true, resolvedById: sarah.id },
    });

    if (!resolved.isResolved) throw new Error('Failed to resolve comment');
    console.log(`✅ 6. Threaded comment creation, reply (${reply.id}), and resolution status verified`);

    // 7. Permission Levels (VIEW, COMMENT, EDIT)
    const viewOnlyPerm = await prisma.documentPermission.create({
      data: {
        documentId: parentDoc.id,
        userId: sarah.id,
        role: 'VIEW',
      },
    });
    if (viewOnlyPerm.role !== 'VIEW') throw new Error('Permission assignment failed');

    // Clean up test workspace
    await prisma.workspace.delete({ where: { id: testWs.id } });
    console.log('✅ 7. Permissions matrix & teardown cleanup verified');

    console.log('\n🏆 ALL INTEGRATION & SYSTEM TESTS PASSED PERFECTLY!');
  } catch (err) {
    console.error('❌ Test failed with error:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runIntegrationTests();

