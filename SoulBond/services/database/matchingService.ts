import { supabase } from './supabase';

export class MatchingService {
  static async likeUser(userId: string, likedUserId: string, isSuperLike = false, comment?: string) {
    const { data, error } = await supabase
      .from('likes')
      .insert([
        {
          user_id: userId,
          liked_user_id: likedUserId,
          is_super_like: isSuperLike,
          comment,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    // Check if it's a mutual like (match)
    const { data: mutualLike } = await supabase
      .from('likes')
      .select('id')
      .eq('user_id', likedUserId)
      .eq('liked_user_id', userId)
      .single();

    if (mutualLike) {
      // Create a match
      return await this.createMatch(userId, likedUserId);
    }

    return data;
  }

  static async createMatch(userId1: string, userId2: string) {
    // Ensure consistent ordering
    const [user1, user2] = userId1 < userId2 ? [userId1, userId2] : [userId2, userId1];

    const { data, error } = await supabase
      .from('matches')
      .insert([
        {
          user_id_1: user1,
          user_id_2: user2,
          is_exclusive: false,
        },
      ])
      .select()
      .single();

    if (error && !error.message.includes('duplicate')) throw error;

    // Calculate compatibility score
    await this.calculateCompatibility(user1, user2);

    return data;
  }

  static async getMatches(userId: string) {
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .or(`user_id_1.eq.${userId},user_id_2.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Get the other user's profile for each match
    return Promise.all(
      data.map(async (match) => {
        const otherUserId = match.user_id_1 === userId ? match.user_id_2 : match.user_id_1;

        const { data: otherUser } = await supabase
          .from('users')
          .select('*')
          .eq('id', otherUserId)
          .single();

        const { data: compatibilityScore } = await supabase
          .from('compatibility_scores')
          .select('compatibility_percentage')
          .or(
            `and(user_id_1.eq.${userId},user_id_2.eq.${otherUserId}),and(user_id_1.eq.${otherUserId},user_id_2.eq.${userId})`
          )
          .single();

        return {
          match,
          otherUser,
          compatibility: compatibilityScore?.compatibility_percentage || 0,
        };
      })
    );
  }

  static async calculateCompatibility(userId1: string, userId2: string): Promise<number> {
    const [user1, user2] = userId1 < userId2 ? [userId1, userId2] : [userId2, userId1];

    // Get both users' profiles
    const { data: profile1 } = await supabase
      .from('users')
      .select('*')
      .eq('id', user1)
      .single();

    const { data: profile2 } = await supabase
      .from('users')
      .select('*')
      .eq('id', user2)
      .single();

    // Get compatibility responses
    const { data: responses1 } = await supabase
      .from('compatibility_responses')
      .select('responses')
      .eq('user_id', user1)
      .single();

    const { data: responses2 } = await supabase
      .from('compatibility_responses')
      .select('responses')
      .eq('user_id', user2)
      .single();

    // Calculate score based on multiple factors
    let score = 50; // Base score

    // Age compatibility (within 5 years preferred)
    const ageDiff = Math.abs(profile1.age - profile2.age);
    if (ageDiff <= 5) score += 15;
    else if (ageDiff <= 10) score += 10;
    else if (ageDiff <= 15) score += 5;

    // Location compatibility (same city)
    if (profile1.city === profile2.city) score += 10;

    // Religion compatibility
    if (profile1.religion === profile2.religion) score += 10;

    // Education compatibility
    if (profile1.education === profile2.education) score += 10;

    // Income compatibility (within 1 LPA range)
    if (Math.abs(profile1.income_lpa - profile2.income_lpa) <= 1) score += 10;

    // Questionnaire compatibility
    if (responses1 && responses2) {
      let matchingAnswers = 0;
      let totalQuestions = 0;

      for (const [key, answer1] of Object.entries(responses1.responses || {})) {
        const answer2 = responses2.responses[key];
        if (answer2) {
          totalQuestions++;
          if (answer1 === answer2) {
            matchingAnswers++;
          }
        }
      }

      if (totalQuestions > 0) {
        const qScore = (matchingAnswers / totalQuestions) * 25;
        score += qScore;
      }
    }

    // Cap at 100
    score = Math.min(score, 100);

    // Store the score
    const { error } = await supabase.from('compatibility_scores').upsert([
      {
        user_id_1: user1,
        user_id_2: user2,
        compatibility_percentage: Math.round(score),
      },
    ]);

    if (error) throw error;

    return Math.round(score);
  }

  static async passOnUser(userId: string, passedUserId: string) {
    // Simply don't like them (they remain in discovery feed unless they like us)
    // This could be tracked separately for analytics if needed
  }

  static async rewindLike(userId: string) {
    // Get the most recent like from this user
    const { data, error } = await supabase
      .from('likes')
      .select('id')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error) throw error;

    // Delete it
    const { error: deleteError } = await supabase
      .from('likes')
      .delete()
      .eq('id', data.id);

    if (deleteError) throw deleteError;
  }

  static async goExclusive(matchId: string) {
    const { data, error } = await supabase
      .from('matches')
      .update({
        is_exclusive: true,
        exclusive_since: new Date().toISOString(),
      })
      .eq('id', matchId)
      .select()
      .single();

    if (error) throw error;

    // Create couples mode entry
    const { error: couplesError } = await supabase
      .from('couples_mode')
      .insert([{ match_id: matchId }]);

    if (couplesError) throw couplesError;

    return data;
  }
}
