import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Award, Users, UserPlus, Camera } from 'lucide-react';
import { authService } from '../services/authService.js';
import { setCredentials } from '../store/slices/authSlice.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import { PageLoader } from '../components/feedback/Loader.jsx';

export function ProfilePage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [matches, setMatches] = useState([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    university: '',
    college: '',
    course: '',
    branch: '',
    semester: '',
    bio: '',
    interests: '',
  });

  useEffect(() => {
    Promise.all([authService.getMyProfile(), authService.getStudyMatches()])
      .then(([profRes, matchRes]) => {
        setData(profRes.data);
        const { user, profile } = profRes.data;
        setForm({
          name: user.name || '',
          university: profile.university || '',
          college: profile.college || '',
          course: profile.course || '',
          branch: profile.branch || '',
          semester: profile.semester || '',
          bio: profile.bio || '',
          interests: (profile.interests || []).join(', '),
        });
        setMatches(matchRes.data.matches || []);
      })
      .catch((err) => toast(getApiErrorMessage(err), 'error'));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        interests: form.interests
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await authService.updateMyProfile(payload);
      setData(res.data);
      dispatch(setCredentials({ user: res.data.user, profile: res.data.profile }));
      toast('Profile updated!', 'success');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleFollow = async (targetId) => {
    try {
      const res = await authService.toggleFollow(targetId);
      toast(res.data.following ? 'Following peer!' : 'Unfollowed peer', 'success');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleImageUpload = async (type, file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res =
        type === 'avatar'
          ? await authService.uploadAvatar(fd)
          : await authService.uploadCover(fd);
      setData((prev) => ({ ...prev, profile: res.data.profile }));
      dispatch(setCredentials({ profile: res.data.profile }));
      toast(`${type === 'avatar' ? 'Profile photo' : 'Cover banner'} updated!`, 'success');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  if (!data) return <PageLoader label="Loading your academic profile..." />;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <Card className="overflow-hidden p-0">
          {/* Cover Banner */}
          <div className="relative h-32 w-full bg-gradient-to-r from-slate-900 via-indigo-900 to-sky-800 sm:h-40">
            {data.profile.coverUrl && (
              <img
                src={data.profile.coverUrl}
                alt="Cover banner"
                className="h-full w-full object-cover"
              />
            )}
            <label className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-950/60 px-2.5 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm hover:bg-slate-950/80">
              <Camera className="h-3.5 w-3.5" />
              Change Cover
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload('cover', e.target.files?.[0])}
              />
            </label>
          </div>

          <div className="px-6 pb-6 pt-3">
            <div className="mb-6 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:gap-4">
              <div className="relative -mt-12 w-fit shrink-0 rounded-full ring-4 ring-surface">
                <Avatar name={data.user.name} src={data.profile.avatarUrl} size="xl" />
                <label
                  title="Upload profile photo"
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-ink shadow-card hover:bg-subtle"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload('avatar', e.target.files?.[0])}
                  />
                </label>
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-xl font-bold text-ink">{data.user.name}</h1>
                <p className="truncate text-xs text-ink-secondary">{data.user.email}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge tone="lavender">{data.user.xp} XP</Badge>
                  <Badge tone="blue">{data.profile.followersCount} Followers</Badge>
                  <Badge tone="neutral">{data.profile.followingCount} Following</Badge>
                </div>
              </div>
            </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <Input
                label="University"
                value={form.university}
                onChange={(e) => setForm({ ...form, university: e.target.value })}
              />
              <Input
                label="College"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
              />
              <Input
                label="Course / Degree"
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
              />
              <Input
                label="Branch"
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
              />
              <Input
                label="Semester"
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
              />
            </div>

            <Input
              label="Academic Interests (comma-separated)"
              placeholder="Machine Learning, Operating Systems, Algorithms"
              value={form.interests}
              onChange={(e) => setForm({ ...form, interests: e.target.value })}
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-ink-secondary">Bio</label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface p-2.5 text-sm text-ink focus:border-brand-accent focus:outline-none"
              />
            </div>

            <Button type="submit" loading={saving}>Save Profile Changes</Button>
          </form>
          </div>
        </Card>
      </div>

      {/* Badges & Smart Study Match */}
      <div className="space-y-6 lg:col-span-4">
        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
            <Award className="h-4 w-4 text-lavender" />
            Achievement Badges
          </h2>
          {data.profile.badges?.length ? (
            <div className="flex flex-wrap gap-2">
              {data.profile.badges.map((b) => (
                <Badge key={b.code} tone="lavender">{b.title}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs text-ink-muted">Upload notes or answer doubts to unlock badges.</p>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
            <Users className="h-4 w-4 text-brand-accent" />
            Smart Study Match
          </h2>
          {matches.length === 0 ? (
            <p className="text-xs text-ink-muted">
              Update your branch, semester, and interests to match with peers.
            </p>
          ) : (
            <div className="space-y-3">
              {matches.slice(0, 5).map((m) => (
                <div key={m._id} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={m.userId?.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-ink">{m.userId?.name}</p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {m.branch || 'Student'} • Sem {m.semester || '—'}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleFollow(m.userId?._id)}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
