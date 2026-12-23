import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text, Image, TouchableOpacity, Modal, StyleSheet, Alert } from 'react-native';
import { COLORS, SIZES } from '../../constants/theme';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Button';
import { MatchingService } from '../../services/database/matchingService';
import { UserService } from '../../services/database/userService';
import { useAuthStore, useDiscoveryStore, useWalletStore } from '../../hooks/useStore';
import { MOCK_USERS, MOCK_MALE_USERS } from '../../utils/mockData';
import { PaymentService } from '../../services/payment/paymentService';
import { supabase } from '../../services/database/supabase';
import { sendGiftToCreator } from '../../services/giftService';

const DiscoveryScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const { discoveryFeed, currentUserIndex, setDiscoveryFeed, nextProfile } = useDiscoveryStore();
  const { soulCoins } = useWalletStore();
  const [loading, setLoading] = useState(true);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filters, setFilters] = useState({
    ageMin: 18,
    ageMax: 50,
    distance: 100,
    religion: null,
    verifiedOnly: false,
  });
  const [likesRemaining, setLikesRemaining] = useState(10);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedUser, setMatchedUser] = useState(null);

  useEffect(() => {
    loadDiscoveryFeed();
  }, []);

  const loadDiscoveryFeed = async () => {
    try {
      setLoading(true);
      // In production, this would fetch from Supabase
      // For now, using mock data
      const feedData = user?.gender === 'Female' ? MOCK_MALE_USERS : MOCK_USERS;
      setDiscoveryFeed(feedData);
    } catch (error) {
      console.error('Error loading discovery feed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    try {
      if (discoveryFeed.length === 0) return;

      const currentProfile = discoveryFeed[currentUserIndex];
      const result = await MatchingService.likeUser(user.id, currentProfile.id);

      // Check if match happened
      if (result?.match_id) {
        setMatchedUser(currentProfile);
        setShowMatchModal(true);
      }

      // Check subscription for unlimited likes
      const isSubscribed = false; // Would check from store
      if (!isSubscribed && likesRemaining <= 1) {
        // Show upgrade prompt
      } else if (!isSubscribed) {
        setLikesRemaining(likesRemaining - 1);
      }

      nextProfile();
    } catch (error) {
      console.error('Error liking user:', error);
    }
  };

  const handleSuperLike = async () => {
    try {
      if (soulCoins < 149) {
        alert('Insufficient coins. Buy more coins to Super Like!');
        return;
      }

      const currentProfile = discoveryFeed[currentUserIndex];
      await MatchingService.likeUser(user.id, currentProfile.id, true);
      await PaymentService.spendCoins(user.id, 149, 'Super Like');

      nextProfile();
    } catch (error) {
      console.error('Error super liking user:', error);
    }
  };

  const handleSendGift = async () => {
    try {
      const currentProfile = discoveryFeed[currentUserIndex];
      if (!user?.id || !currentProfile?.id) return;

      if (soulCoins < 1000) {
        Alert.alert(
          'Not Enough Coins',
          'You need 1,000 Coins () to send a Soul Diamond gift. Open Wallet to top up!',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Wallet', onPress: () => navigation.navigate('Wallet') }
          ]
        );
        return;
      }

      const res = await sendGiftToCreator(supabase, user.id, currentProfile.id, 1000);
      if (res?.success) {
        Alert.alert(
          '🎁 Gift Sent!',
          You sent a  Soul Diamond to !\n\n• You got 100 Cashback Coins () back!\n• Creator earned .00!
        );
      } else {
        Alert.alert('Gift Failed', res?.message || 'Unable to send gift');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send gift');
    }
  };

  const handlePass = () => {
    nextProfile();
  };

  const handleRewind = async () => {
    try {
      await MatchingService.rewindLike(user.id);
      // Move back to previous profile
    } catch (error) {
      console.error('Error rewinding:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading profiles...</Text>
      </View>
    );
  }

  if (!discoveryFeed.length) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>No more profiles to show</Text>
        <Button title="Refresh" onPress={loadDiscoveryFeed} style={styles.button} />
      </View>
    );
  }

  const currentProfile = discoveryFeed[currentUserIndex];

  return (
    <View style={styles.container}>
      {/* Header with Filters */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setFilterModalVisible(true)}
        >
          <Text style={styles.filterText}>ðŸŽš Filters</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Wallet')}><Text style={styles.likeCounter}>💰 Wallet ({soulCoins} Coins) | </Text></TouchableOpacity><Text style={styles.likeCounter}>
          Likes: {likesRemaining}/10 {soulCoins > 0 && `| Coins: ${soulCoins}`}
        </Text>
      </View>

      {/* Profile Card */}
      <View style={styles.cardContainer}>
        <Image
          source={{ uri: currentProfile.profile_photos[0] }}
          style={styles.profileImage}
        />

        {/* Gradient Overlay */}
        <View style={styles.overlay} />

        {/* Profile Info */}
        <View style={styles.profileInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>
              {currentProfile.full_name}, {currentProfile.age}
            </Text>
            {currentProfile.is_verified && <Badge label="âœ“ Verified" variant="success" />}
          </View>

          <Text style={styles.location}>ðŸ“ {currentProfile.city}</Text>

          <View style={styles.tagsContainer}>
            {currentProfile.relationship_intent && (
              <Badge label={currentProfile.relationship_intent} variant="primary" size="small" />
            )}
            {currentProfile.marriage_timeline && (
              <Badge label={currentProfile.marriage_timeline} variant="primary" size="small" />
            )}
          </View>

          <View style={styles.compatibilityContainer}>
            <View style={styles.compatibilityBar}>
              <View
                style={[
                  styles.compatibilityFill,
                  { width: `${currentProfile.compatibility_score || 65}%` },
                ]}
              />
            </View>
            <Text style={styles.compatibilityText}>
              {currentProfile.compatibility_score || 65}% Compatible
            </Text>
          </View>

          <Text style={styles.bio} numberOfLines={2}>
            {currentProfile.bio}
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.passButton]}
          onPress={handlePass}
        >
          <Text style={styles.actionIcon}>âœ•</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.rewindButton]}
          onPress={handleRewind}
        >
          <Text style={styles.actionIcon}>â†º</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.likeButton]}
          onPress={handleLike}
        >
          <Text style={styles.actionIcon}>â™¥</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#F59E0B' }]}
          onPress={handleSendGift}
        >
          <Text style={styles.actionIcon}>🎁</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.superLikeButton]}
          onPress={handleSuperLike}
        >
          <Text style={styles.actionIcon}>âœ¨</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="slide"
      >
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Filters</Text>
            {/* Filter controls would go here */}
            <Button
              title="Apply"
              onPress={() => setFilterModalVisible(false)}
              style={styles.applyButton}
            />
          </View>
        </View>
      </Modal>

      {/* Match Celebration Modal */}
      <Modal
        visible={showMatchModal}
        transparent
        animationType="fade"
      >
        <View style={styles.matchOverlay}>
          <View style={styles.matchModal}>
            <Text style={styles.matchTitle}>ðŸŽ‰ It's a Match! ðŸŽ‰</Text>
            <Text style={styles.matchText}>
              You and {matchedUser?.full_name} like each other!
            </Text>
            <Image
              source={{ uri: matchedUser?.profile_photos[0] }}
              style={styles.matchImage}
            />
            <Button
              title="Start Chatting"
              onPress={() => {
                setShowMatchModal(false);
                navigation.navigate('ChatDetail', { userId: matchedUser?.id });
              }}
              style={styles.chatButton}
            />
            <Button
              title="Keep Discovering"
              variant="outline"
              onPress={() => setShowMatchModal(false)}
              style={styles.continueButton}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.base,
    paddingVertical: SIZES.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterButton: {
    paddingHorizontal: SIZES.base,
    paddingVertical: SIZES.sm,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
  },
  likeCounter: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  cardContainer: {
    flex: 1,
    margin: SIZES.base,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
    elevation: 5,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  profileInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SIZES.base,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.background,
    marginRight: SIZES.sm,
  },
  location: {
    fontSize: 14,
    color: COLORS.background,
    marginBottom: SIZES.sm,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SIZES.sm,
  },
  compatibilityContainer: {
    marginBottom: SIZES.sm,
  },
  compatibilityBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  compatibilityFill: {
    height: '100%',
    backgroundColor: COLORS.accent,
  },
  compatibilityText: {
    fontSize: 12,
    color: COLORS.background,
  },
  bio: {
    fontSize: 14,
    color: COLORS.background,
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SIZES.lg,
    paddingHorizontal: SIZES.base,
    gap: SIZES.base,
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  passButton: {
    backgroundColor: '#E74C3C',
  },
  rewindButton: {
    backgroundColor: COLORS.secondary,
  },
  likeButton: {
    backgroundColor: COLORS.primary,
    width: 72,
    height: 72,
  },
  superLikeButton: {
    backgroundColor: COLORS.accent,
  },
  actionIcon: {
    fontSize: 28,
    color: COLORS.background,
  },
  loadingText: {
    textAlign: 'center',
    color: COLORS.textLight,
    fontSize: 16,
    marginTop: SIZES.xl,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.text,
    fontSize: 18,
    marginTop: SIZES.xl,
  },
  button: {
    marginHorizontal: SIZES.base,
    marginTop: SIZES.lg,
  },
  modal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    padding: SIZES.lg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.lg,
  },
  applyButton: {
    marginTop: SIZES.lg,
  },
  matchOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  matchModal: {
    backgroundColor: COLORS.background,
    borderRadius: 20,
    padding: SIZES.xl,
    alignItems: 'center',
  },
  matchTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SIZES.base,
  },
  matchText: {
    fontSize: 16,
    color: COLORS.text,
    marginBottom: SIZES.base,
  },
  matchImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: SIZES.lg,
  },
  chatButton: {
    width: '100%',
    marginBottom: SIZES.sm,
  },
  continueButton: {
    width: '100%',
  },
});

export default DiscoveryScreen;

