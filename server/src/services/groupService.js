import Group from '../models/Group.js';
import GroupMember from '../models/GroupMember.js';
import { ApiError } from '../utils/ApiError.js';
import { slugify } from '../helpers/slugHelper.js';
import { awardXp } from '../helpers/xpHelper.js';
import { XP_REWARDS } from '../constants/gamification.js';

export async function listGroups(query = {}) {
  const filter = {};
  if (query.subject) filter.subject = new RegExp(query.subject, 'i');
  if (query.q?.trim()) {
    const regex = new RegExp(query.q.trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { subject: regex }];
  }
  return Group.find(filter).populate('creatorId', 'name role').sort({ membersCount: -1, createdAt: -1 });
}

export async function createGroup(userId, payload) {
  const baseSlug = slugify(payload.name) || 'study-group';
  const slug = `${baseSlug}-${Date.now().toString(36)}`;

  const group = await Group.create({
    ...payload,
    slug,
    creatorId: userId,
    membersCount: 1,
  });

  await GroupMember.create({
    groupId: group._id,
    userId,
    role: 'owner',
    status: 'active',
  });

  await awardXp(userId, XP_REWARDS.CREATE_GROUP);
  return group;
}

export async function getGroupDetail(groupId, viewerId = null) {
  const group = await Group.findById(groupId).populate('creatorId', 'name role');
  if (!group) throw new ApiError(404, 'Study community not found');

  const members = await GroupMember.find({ groupId, status: 'active' })
    .populate('userId', 'name role xp')
    .limit(50);

  const membership = viewerId
    ? members.find((m) => m.userId?._id?.toString() === viewerId.toString()) || null
    : null;

  return { group, members, membership };
}

export async function toggleJoinGroup(groupId, userId) {
  const group = await Group.findById(groupId);
  if (!group) throw new ApiError(404, 'Study community not found');

  const existing = await GroupMember.findOne({ groupId, userId });
  if (existing) {
    if (existing.role === 'owner') {
      throw new ApiError(400, 'Group owner cannot leave without transferring ownership');
    }
    await existing.deleteOne();
    group.membersCount = Math.max(0, group.membersCount - 1);
    await group.save();
    return { joined: false, membersCount: group.membersCount };
  }

  await GroupMember.create({ groupId, userId, role: 'member', status: 'active' });
  group.membersCount += 1;
  await group.save();
  return { joined: true, membersCount: group.membersCount };
}

export async function addGroupAnnouncement(groupId, userId, { title, content }) {
  const member = await GroupMember.findOne({ groupId, userId, status: 'active' });
  if (!member || !['owner', 'admin', 'moderator'].includes(member.role)) {
    throw new ApiError(403, 'Only group moderators or admins can post announcements');
  }
  const group = await Group.findById(groupId);
  group.announcements.unshift({ authorId: userId, title, content });
  await group.save();
  return group.announcements[0];
}

export async function addGroupEvent(groupId, userId, { title, description, scheduledAt, meetingLink }) {
  const member = await GroupMember.findOne({ groupId, userId, status: 'active' });
  if (!member) {
    throw new ApiError(403, 'Join the community to schedule an event');
  }
  const group = await Group.findById(groupId);
  group.events.unshift({
    creatorId: userId,
    title,
    description,
    scheduledAt: new Date(scheduledAt),
    meetingLink,
  });
  await group.save();
  return group.events[0];
}
