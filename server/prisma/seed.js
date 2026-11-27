"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting database seeding...');
    // Clean existing data
    await prisma.activityLog.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.commentReply.deleteMany();
    await prisma.comment.deleteMany();
    await prisma.documentVersion.deleteMany();
    await prisma.documentPermission.deleteMany();
    await prisma.document.deleteMany();
    await prisma.invitation.deleteMany();
    await prisma.workspaceMember.deleteMany();
    await prisma.workspace.deleteMany();
    await prisma.user.deleteMany();
    const passwordHash = await bcryptjs_1.default.hash('password123', 10);
    // 1. Create Demo Users
    const alex = await prisma.user.create({
        data: {
            email: 'alex@nexvia.io',
            name: 'Alex Rivera',
            password: passwordHash,
            jobTitle: 'Principal Product Architect',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            color: '#6366F1', // Indigo
        },
    });
    const sarah = await prisma.user.create({
        data: {
            email: 'sarah@nexvia.io',
            name: 'Sarah Chen',
            password: passwordHash,
            jobTitle: 'Lead Product Designer',
            avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
            color: '#EC4899', // Pink
        },
    });
    const marcus = await prisma.user.create({
        data: {
            email: 'marcus@nexvia.io',
            name: 'Marcus Vance',
            password: passwordHash,
            jobTitle: 'Staff Distributed Systems Engineer',
            avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
            color: '#10B981', // Emerald
        },
    });
    const elena = await prisma.user.create({
        data: {
            email: 'elena@nexvia.io',
            name: 'Elena Rostova',
            password: passwordHash,
            jobTitle: 'VP of Product Strategy',
            avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
            color: '#F59E0B', // Amber
        },
    });
    console.log('✅ Created 4 demo users');
    // 2. Create Workspace
    const workspace = await prisma.workspace.create({
        data: {
            name: 'Nexvia Product Studio',
            slug: 'nexvia-studio',
            description: 'The core workspace for next-generation collaborative apps and specs.',
            icon: '🌌',
            ownerId: alex.id,
            members: {
                create: [
                    { userId: alex.id, role: 'OWNER' },
                    { userId: sarah.id, role: 'ADMIN' },
                    { userId: marcus.id, role: 'MEMBER' },
                    { userId: elena.id, role: 'GUEST' },
                ],
            },
        },
    });
    console.log(`✅ Created workspace: ${workspace.name}`);
    // 3. Create Documents
    const roadmapDoc = await prisma.document.create({
        data: {
            workspaceId: workspace.id,
            title: '🚀 Product Vision & 2027 Roadmap',
            icon: '🗺️',
            isStarred: true,
            lastEditedById: alex.id,
            content: JSON.stringify({
                type: 'doc',
                content: [
                    {
                        type: 'heading',
                        attrs: { level: 1 },
                        content: [{ type: 'text', text: 'Nexvia 2027 Strategic Roadmap' }],
                    },
                    {
                        type: 'paragraph',
                        content: [
                            {
                                type: 'text',
                                text: 'Welcome to the master strategy doc. Nexvia combines ',
                            },
                            {
                                type: 'text',
                                marks: [{ type: 'bold' }],
                                text: 'Notion simplicity',
                            },
                            {
                                type: 'text',
                                text: ', ',
                            },
                            {
                                type: 'text',
                                marks: [{ type: 'bold' }],
                                text: 'Figma multi-cursor awareness',
                            },
                            {
                                type: 'text',
                                text: ', and ',
                            },
                            {
                                type: 'text',
                                marks: [{ type: 'bold' }],
                                text: 'Linear precision keyboard ergonomics',
                            },
                            {
                                type: 'text',
                                text: '.',
                            },
                        ],
                    },
                    {
                        type: 'heading',
                        attrs: { level: 2 },
                        content: [{ type: 'text', text: 'Core Pillars' }],
                    },
                    {
                        type: 'bulletList',
                        content: [
                            {
                                type: 'listItem',
                                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Sub-50ms CRDT delta sync across WebSocket' }] }],
                            },
                            {
                                type: 'listItem',
                                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Live presence with Figma-style floating avatars and cursors' }] }],
                            },
                            {
                                type: 'listItem',
                                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Granular permissions: View, Comment, and Edit' }] }],
                            },
                            {
                                type: 'listItem',
                                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Full Snapshot Version History with one-click restore' }] }],
                            },
                        ],
                    },
                    {
                        type: 'heading',
                        attrs: { level: 3 },
                        content: [{ type: 'text', text: 'Q1 Deliverables Checklist' }],
                    },
                    {
                        type: 'taskList',
                        content: [
                            {
                                type: 'taskItem',
                                attrs: { checked: true },
                                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'TipTap rich-text integration with slash command menu' }] }],
                            },
                            {
                                type: 'taskItem',
                                attrs: { checked: true },
                                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Yjs CRDT server & awareness distribution' }] }],
                            },
                            {
                                type: 'taskItem',
                                attrs: { checked: true },
                                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Multi-tenant workspace switcher & invitation engine' }] }],
                            },
                            {
                                type: 'taskItem',
                                attrs: { checked: false },
                                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Global offline-first cache indexing' }] }],
                            },
                        ],
                    },
                    {
                        type: 'blockquote',
                        content: [
                            {
                                type: 'paragraph',
                                content: [
                                    {
                                        type: 'text',
                                        text: '"Simplicity is about subtracting the obvious and adding the meaningful." — John Maeda',
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        type: 'codeBlock',
                        attrs: { language: 'typescript' },
                        content: [
                            {
                                type: 'text',
                                text: '// Yjs CRDT Synchronization Contract\nconst doc = new Y.Doc();\nconst awareness = new awarenessProtocol.Awareness(doc);\nawareness.setLocalStateField("user", { name: "Alex", color: "#6366F1" });',
                            },
                        ],
                    },
                ],
            }),
        },
    });
    const specDoc = await prisma.document.create({
        data: {
            workspaceId: workspace.id,
            title: '⚙️ Real-time CRDT & Yjs Architecture',
            icon: '⚡',
            isStarred: true,
            lastEditedById: marcus.id,
            content: JSON.stringify({
                type: 'doc',
                content: [
                    {
                        type: 'heading',
                        attrs: { level: 1 },
                        content: [{ type: 'text', text: 'Real-time CRDT & Yjs Architecture' }],
                    },
                    {
                        type: 'paragraph',
                        content: [
                            {
                                type: 'text',
                                text: 'This document defines the zero-loss mathematical consistency model powering Nexvia.',
                            },
                        ],
                    },
                    {
                        type: 'heading',
                        attrs: { level: 2 },
                        content: [{ type: 'text', text: 'Conflict-Free Replicated Data Types' }],
                    },
                    {
                        type: 'paragraph',
                        content: [
                            {
                                type: 'text',
                                text: 'Every mutation is encoded into state vectors. Concurrent edits automatically converge without locking or race conditions.',
                            },
                        ],
                    },
                ],
            }),
        },
    });
    const designDoc = await prisma.document.create({
        data: {
            workspaceId: workspace.id,
            title: '🎨 Design System Guidelines (Linear & Notion Style)',
            icon: '✨',
            isStarred: false,
            lastEditedById: sarah.id,
            content: JSON.stringify({
                type: 'doc',
                content: [
                    {
                        type: 'heading',
                        attrs: { level: 1 },
                        content: [{ type: 'text', text: 'Nexvia Design System' }],
                    },
                    {
                        type: 'paragraph',
                        content: [
                            {
                                type: 'text',
                                text: 'Our design philosophy embraces minimal cognitive overhead, subtle contrast, and keyboard-first fluidity.',
                            },
                        ],
                    },
                ],
            }),
        },
    });
    console.log('✅ Created 3 core documents');
    // 4. Create Document Versions (for testing version history)
    await prisma.documentVersion.create({
        data: {
            documentId: roadmapDoc.id,
            createdById: alex.id,
            title: 'Initial Draft v0.1',
            changeSummary: 'Created initial strategic objectives and pillar list',
            content: roadmapDoc.content,
            createdAt: new Date(Date.now() - 3600 * 1000 * 24 * 2), // 2 days ago
        },
    });
    await prisma.documentVersion.create({
        data: {
            documentId: roadmapDoc.id,
            createdById: sarah.id,
            title: 'Pillar Review & Task Additions v0.2',
            changeSummary: 'Added Q1 checklist and design system synchronization',
            content: roadmapDoc.content,
            createdAt: new Date(Date.now() - 3600 * 1000 * 6), // 6 hours ago
        },
    });
    console.log('✅ Created document versions for history test');
    // 5. Create Comments & Replies
    const comment1 = await prisma.comment.create({
        data: {
            documentId: roadmapDoc.id,
            authorId: sarah.id,
            selectedText: 'Sub-50ms CRDT delta sync across WebSocket',
            content: 'Can we benchmark this on 3G mobile connections to ensure zero jitter?',
            createdAt: new Date(Date.now() - 3600 * 1000 * 3),
        },
    });
    await prisma.commentReply.create({
        data: {
            commentId: comment1.id,
            authorId: marcus.id,
            content: 'Tested yesterday with simulated 200ms latency. The local optimistic updates mask the roundtrip completely!',
            createdAt: new Date(Date.now() - 3600 * 1000 * 2),
        },
    });
    const comment2 = await prisma.comment.create({
        data: {
            documentId: roadmapDoc.id,
            authorId: alex.id,
            selectedText: 'Q1 Deliverables Checklist',
            content: 'All teams approved these targets in Monday sync.',
            isResolved: true,
            resolvedById: alex.id,
            createdAt: new Date(Date.now() - 3600 * 1000 * 5),
        },
    });
    console.log('✅ Created comments and replies');
    // 6. Create Notifications
    await prisma.notification.create({
        data: {
            userId: alex.id,
            type: 'COMMENT',
            title: 'New Reply on Roadmap',
            message: 'Marcus Vance replied to Sarah Chen on "Product Vision & 2027 Roadmap"',
            link: `/document/${roadmapDoc.id}`,
        },
    });
    await prisma.notification.create({
        data: {
            userId: alex.id,
            type: 'INVITATION',
            title: 'Team Member Joined',
            message: 'Elena Rostova joined Nexvia Product Studio workspace.',
            link: `/workspace/${workspace.id}`,
        },
    });
    console.log('✅ Created initial notifications');
    console.log('🎉 Database seeding complete!');
}
main()
    .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
