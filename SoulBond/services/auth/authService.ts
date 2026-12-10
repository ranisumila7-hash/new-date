import { supabase } from '../database/supabase';

export class AuthService {
  static async signUpWithPhoneOTP(phoneNumber: string) {
    // Format phone number
    const formattedPhone = phoneNumber.startsWith('+91') ? phoneNumber : `+91${phoneNumber}`;

    try {
      const { data, error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
      });

      if (error) throw error;
      return { success: true, sessionId: data?.session?.id };
    } catch (error) {
      console.error('Phone OTP signup error:', error);
      throw error;
    }
  }

  static async verifyOTP(phoneNumber: string, token: string) {
    const formattedPhone = phoneNumber.startsWith('+91') ? phoneNumber : `+91${phoneNumber}`;

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: formattedPhone,
        token,
        type: 'sms',
      });

      if (error) throw error;
      return { success: true, user: data.user, session: data.session };
    } catch (error) {
      console.error('OTP verification error:', error);
      throw error;
    }
  }

  static async signUpWithEmail(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;
      return { success: true, user: data.user };
    } catch (error) {
      console.error('Email signup error:', error);
      throw error;
    }
  }

  static async signInWithEmail(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return { success: true, user: data.user, session: data.session };
    } catch (error) {
      console.error('Email signin error:', error);
      throw error;
    }
  }

  static async signInWithGoogle(idToken: string) {
    try {
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });

      if (error) throw error;
      return { success: true, user: data.user, session: data.session };
    } catch (error) {
      console.error('Google signin error:', error);
      throw error;
    }
  }

  static async signInWithApple(idToken: string) {
    try {
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'apple',
        token: idToken,
      });

      if (error) throw error;
      return { success: true, user: data.user, session: data.session };
    } catch (error) {
      console.error('Apple signin error:', error);
      throw error;
    }
  }

  static async getCurrentUser() {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) throw error;
    return user;
  }

  static async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  }

  static async deleteAccount(userId: string) {
    try {
      // Mark account as deleted
      await supabase
        .from('users')
        .update({
          account_deleted: true,
          account_paused: true,
        })
        .eq('id', userId);

      // Sign out
      await this.signOut();

      return { success: true };
    } catch (error) {
      console.error('Account deletion error:', error);
      throw error;
    }
  }

  static async pauseAccount(userId: string) {
    try {
      await supabase
        .from('users')
        .update({ account_paused: true })
        .eq('id', userId);

      return { success: true };
    } catch (error) {
      console.error('Account pause error:', error);
      throw error;
    }
  }

  static async resumeAccount(userId: string) {
    try {
      await supabase
        .from('users')
        .update({ account_paused: false })
        .eq('id', userId);

      return { success: true };
    } catch (error) {
      console.error('Account resume error:', error);
      throw error;
    }
  }

  static async resetPassword(email: string) {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'com.soulbond.app://reset-password',
      });

      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Password reset error:', error);
      throw error;
    }
  }

  static async updatePassword(newPassword: string) {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Password update error:', error);
      throw error;
    }
  }
}
