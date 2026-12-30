// Full-screen look at an event's flyer, opened from the expand button on the
// detail screen's hero.
//
// Flyers are posters with small print — dates, rooms, QR codes — and the hero
// shows one at under half the screen width, which is not enough to read them.
//
// Pinch-to-zoom comes from the native ScrollView (maximumZoomScale), which is
// iOS-only: Android ignores the prop and simply shows the flyer full-size. There
// is no image-zoom library in the app, and pulling one in for the platform that
// already fills the screen with the image was not worth the dependency.

import HeaderButton from '@/app/components/buttons/HeaderButton';
import React from 'react';
import { Image, Modal, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// theme-exempt: a media viewer is black in both themes, so the flyer is never
// framed by a light surface. The close button is the dark glass HeaderButton.
const BACKDROP = '#000000';

interface FlyerFullscreenModalProps {
  visible: boolean;
  uri: string;
  onClose: () => void;
}

export default function FlyerFullscreenModal({ visible, uri, onClose }: FlyerFullscreenModalProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
    >
      <View style={styles.backdrop}>
        <ScrollView
          maximumZoomScale={4}
          minimumZoomScale={1}
          bouncesZoom
          centerContent
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ width, height }}
        >
          <Image
            source={{ uri }}
            style={{ width, height }}
            resizeMode="contain"
            accessibilityLabel="Event flyer"
          />
        </ScrollView>

        {/* At the safe-area top, 20pt in, as in the header-button spec. */}
        <HeaderButton
          type="close"
          accessibilityLabel="Close flyer"
          onPress={onClose}
          style={[styles.close, { top: insets.top }]}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: BACKDROP,
  },
  close: {
    position: 'absolute',
    right: 20,
  },
});
