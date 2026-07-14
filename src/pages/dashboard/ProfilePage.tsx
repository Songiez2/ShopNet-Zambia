import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { updateProfile } from '@/lib/api';
import { toast } from 'sonner';
import { MediaUpload } from '@/components/ui/media-upload';

const schema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  language: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: {
      full_name: profile?.full_name ?? '',
      phone: profile?.phone ?? '',
      country: profile?.country ?? '',
      city: profile?.city ?? '',
      language: profile?.language ?? 'en',
    },
  });

  async function handleAvatarChange(url: string) {
    await updateProfile({ avatar_url: url });
    await refreshProfile();
    toast.success('Profile photo updated');
  }

  async function onSubmit(values: FormValues) {
    await updateProfile(values);
    await refreshProfile();
    toast.success('Profile updated');
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>My Profile</CardTitle></CardHeader>
        <CardContent>
          {/* Avatar upload */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <MediaUpload
                bucket="user-avatars"
                pathPrefix={`avatars/${profile?.id ?? 'user'}_`}
                value={profile?.avatar_url ?? ''}
                onChange={handleAvatarChange}
                variant="avatar"
                accept="image/*"
                label="Change photo"
              />
            </div>
            <div>
              <p className="font-semibold">{profile?.full_name ?? 'User'}</p>
              <p className="text-sm text-muted-foreground capitalize flex items-center gap-1">
                {profile?.role !== 'user' && <CheckCircle className="w-3 h-3 text-primary" />}
                {profile?.role ?? 'user'}
              </p>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="full_name" render={({ field }) => (
                <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input {...field} type="tel" placeholder="+260 ..." /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="country" render={({ field }) => (
                  <FormItem><FormLabel>Country</FormLabel><FormControl><Input {...field} placeholder="Zambia" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="city" render={({ field }) => (
                  <FormItem><FormLabel>City</FormLabel><FormControl><Input {...field} placeholder="Lusaka" /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</> : 'Save Changes'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
