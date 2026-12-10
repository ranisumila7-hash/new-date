import { supabase } from './supabase';
import { Database } from './supabase';

export class UserService {
  static async getCurrentUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  }

  static async getUserProfile(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  }

  static async updateUserProfile(userId: string, updates: Database['public']['Tables']['users']['Update']) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async createUserProfile(userData: Database['public']['Tables']['users']['Insert']) {
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async uploadProfilePhoto(userId: string, photoUri: string, photoIndex: number) {
    const response = await fetch(photoUri);
    const blob = await response.blob();
    const fileName = `${userId}/photo_${photoIndex}_${Date.now()}.jpg`;

    const { data, error } = await supabase.storage
      .from('profile-photos')
      .upload(fileName, blob, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) throw error;

    const { data: publicUrl } = supabase.storage
      .from('profile-photos')
      .getPublicUrl(fileName);

    return publicUrl.publicUrl;
  }

  static async uploadSelfieVerification(userId: string, photoUri: string) {
    const response = await fetch(photoUri);
    const blob = await response.blob();
    const fileName = `${userId}/selfie_${Date.now()}.jpg`;

    const { data, error } = await supabase.storage
      .from('selfie-verification')
      .upload(fileName, blob, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) throw error;

    const { data: publicUrl } = supabase.storage
      .from('selfie-verification')
      .getPublicUrl(fileName);

    return publicUrl.publicUrl;
  }

  static async uploadVoicePrompt(userId: string, audioUri: string) {
    const response = await fetch(audioUri);
    const blob = await response.blob();
    const fileName = `${userId}/voice_prompt_${Date.now()}.m4a`;

    const { data, error } = await supabase.storage
      .from('voice-prompts')
      .upload(fileName, blob, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) throw error;

    const { data: publicUrl } = supabase.storage
      .from('voice-prompts')
      .getPublicUrl(fileName);

    return publicUrl.publicUrl;
  }

  static async getDiscoveryFeed(currentUserId: string, limit = 20) {
    // Get current user preferences
    const userProfile = await this.getUserProfile(currentUserId);

    // Get users to show (not liked, not matched, not blocked, different gender)
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .neq('id', currentUserId)
      .neq('gender', userProfile.gender)
      .eq('account_paused', false)
      .eq('account_deleted', false)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    // Filter out already liked/matched users
    const filteredUsers = await Promise.all(
      data.map(async (user) => {
        const { data: liked } = await supabase
          .from('likes')
          .select('id')
          .eq('user_id', currentUserId)
          .eq('liked_user_id', user.id)
          .single();

        const { data: matched } = await supabase
          .from('matches')
          .select('id')
          .or(
            `and(user_id_1.eq.${currentUserId},user_id_2.eq.${user.id}),and(user_id_1.eq.${user.id},user_id_2.eq.${currentUserId})`
          )
          .single();

        const { data: blocked } = await supabase
          .from('blocked_users')
          .select('id')
          .or(
            `and(user_id.eq.${currentUserId},blocked_user_id.eq.${user.id}),and(user_id.eq.${user.id},blocked_user_id.eq.${currentUserId})`
          )
          .single();

        if (!liked && !matched && !blocked) {
          return user;
        }
        return null;
      })
    );

    return filteredUsers.filter(Boolean);
  }

  static async blockUser(userId: string, blockedUserId: string) {
    const { error } = await supabase
      .from('blocked_users')
      .insert([{ user_id: userId, blocked_user_id: blockedUserId }]);

    if (error) throw error;
  }

  static async isUserBlocked(userId: string, otherUserId: string) {
    const { data, error } = await supabase
      .from('blocked_users')
      .select('id')
      .or(
        `and(user_id.eq.${userId},blocked_user_id.eq.${otherUserId}),and(user_id.eq.${otherUserId},blocked_user_id.eq.${userId})`
      )
      .single();

    return !!data;
  }
}
