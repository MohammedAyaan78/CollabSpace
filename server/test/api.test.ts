import { prisma } from '../src/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

async function runTests() {
  console.log('🧪 Starting API & Database Verification Tests...');

  try {
    // 1. Verify users exist
    const users = await prisma.user.findMany();
    if (users.length < 4) {
      throw new Error(`Expected at least 4 users, found ${users.length}`);
    }
    console.log(`✅ 1. Users test passed: ${users.length} users active`);

    // 2. Verify password comparison
    const alex = users.find((u) => u.email === 'alex@nexvia.io');
    if (!alex) throw new Error('Alex user not found');
    const isPasswordValid = await bcrypt.compare('password123', alex.password);
    if (!isPasswordValid) throw new Error('Password hash check failed');
    console.log('✅ 2. Auth password hash check passed');

    // 3. Verify workspace & membership
    const workspace = await prisma.workspace.findFirst({
      include: { members: true, documents: true },
    });
    if (!workspace || workspace.members.length === 0) {
      throw new Error('Workspace or members not found');
    }
    console.log(`✅ 3. Workspace structure test passed: "${workspace.name}" with ${workspace.members.length} members`);

    // 4. Verify documents and tree
    const docs = await prisma.document.findMany({
      include: { versions: true, comments: true },
    });
    if (docs.length < 3) {
      throw new Error(`Expected at least 3 documents, found ${docs.length}`);
    }
    console.log(`✅ 4. Documents test passed: ${docs.length} documents seeded`);

    // 5. Verify document versions snapshot
    const docWithVersion = docs.find((d) => d.versions.length > 0);
    if (!docWithVersion) throw new Error('No document with version history found');
    console.log(`✅ 5. Version history test passed: "${docWithVersion.title}" has ${docWithVersion.versions.length} versions`);

    // 6. Verify comments & replies
    const comments = await prisma.comment.findMany({
      include: { replies: true },
    });
    const threadedComment = comments.find((c) => c.replies.length > 0);
    if (!threadedComment) throw new Error('Threaded comment with replies not found');
    console.log(`✅ 6. Threaded comments test passed: Found comment with ${threadedComment.replies.length} replies`);

    console.log('🎉 ALL BACKEND TESTS PASSED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runTests();

