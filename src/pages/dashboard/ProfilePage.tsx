import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { Reveal } from '../../components/Reveal.tsx';
import { SafeImage } from '../../components/SafeImage.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { Input } from '../../components/ui/input.tsx';
import { Label } from '../../components/ui/label.tsx';
import { Textarea } from '../../components/ui/textarea.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { apiFetch, uploadImageFile } from '../../lib/api.ts';
import { User } from '../../types/index.ts';

export function ProfilePage() {
  const { user, setAuthenticatedUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [area, setArea] = useState(user?.area || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [image, setImage] = useState(user?.image || '');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImageFile(file);
      setImage(res.url);
      toast.success('Profile photo uploaded. Save changes to apply.');
    } catch (err: any) {
      toast.error(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch<{ user: User; token: string }>('/api/users/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          area: area.trim(),
          bio: bio.trim(),
          image: image.trim(),
        }),
      });
      setAuthenticatedUser(res.user, res.token);
      toast.success('Profile updated!');
    } catch (err: any) {
      toast.error(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Profile Settings"
      breadcrumb="Dashboard / Profile"
    >
      <Reveal className="max-w-2xl">
        <Card className="p-6 sm:p-8">
          <div className="border-b pb-5">
            <h2 className="font-display text-lg font-bold text-foreground">
              Profile Information
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Update your photo, contact details, and repair specialties.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 pt-6">
            {/* Avatar Upload */}
            <div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-center">
              {image ? (
                <SafeImage
                  src={image}
                  alt={name || 'Profile'}
                  className="size-20 shrink-0 rounded-2xl border border-border object-cover"
                />
              ) : (
                <span className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-primary font-display text-xl font-bold uppercase text-primary-foreground">
                  {(name || user?.name || 'FM').slice(0, 2)}
                </span>
              )}

              <div>
                <label
                  htmlFor="profile-photo"
                  className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent"
                >
                  <Upload className="size-4" aria-hidden="true" />
                  <span>{uploading ? 'Uploading...' : 'Upload Profile Photo'}</span>
                  <input
                    id="profile-photo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                <p className="mt-2 text-xs text-muted-foreground">
                  JPEG, PNG, or WEBP up to 5 MB. Uploaded securely via ImgBB / server storage.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-email">Email (Read-Only)</Label>
                <Input
                  id="profile-email"
                  type="email"
                  value={user?.email || ''}
                  readOnly
                  aria-readonly="true"
                  className="cursor-not-allowed bg-muted text-muted-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-role">Account Role (Read-Only)</Label>
                <Input
                  id="profile-role"
                  type="text"
                  value={user?.role || ''}
                  readOnly
                  aria-readonly="true"
                  className="cursor-not-allowed bg-muted capitalize text-muted-foreground"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Full Name *</Label>
              <Input
                id="profile-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-phone">Phone Number</Label>
                <Input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-area">Service Area / Neighborhood</Label>
                <Input
                  id="profile-area"
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-bio">Bio / Technical Specialties</Label>
              <Textarea
                id="profile-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell customers about your repair background or device needs..."
              />
            </div>

            <div className="border-t pt-6">
              <Button type="submit" disabled={saving || uploading}>
                {saving ? 'Saving Profile...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Card>
      </Reveal>
    </DashboardLayout>
  );
}
