// The round 44pt glass buttons that float over an event's hero and the
// fullscreen flyer: back, close, edit and expand.
//
// SPEC (handoff "header back and close buttons", Dec 30 2026, sizes read off a
// 3x screenshot): 44 x 44, fully round, iOS 26 Liquid Glass (interactive, dark),
// white SF Symbol at medium weight. Below iOS 26 -- and on Android and web --
// the glass is a flat #28292C disc with a 1pt 10%-white rim that dims to 60%
// while pressed, since there is no glass to react to the touch.
//
// WHY ALWAYS DARK. These sit on photos and on the hero's warm grey in either
// theme, never on a plain surface, so a theme-following disc would be light on
// a light flyer and vanish. A dark disc with a white glyph reads on anything,
// which is why the spec pins it (and why the hex values below are exempt from
// the lhl* token rule).
//
// Glass uses the same check as the tab bar (GLASS_TAB_BAR_SUPPORTED): iOS 26 AND
// a binary built against the iOS 26 SDK. isLiquidGlassAvailable alone would
// accept an old-SDK build running in compatibility mode, where GlassView draws
// nothing and the glyph would float with no disc at all.
//
// Icons are SF Symbols on iOS; elsewhere SymbolView falls back to the app's own
// SVGs, drawn at the same size so the button looks the same on every platform.
//
// Positioning is the caller's: pass `style` (usually absolute) -- the spec's 20pt
// side inset lives with each screen, which knows its own safe area.

import { GLASS_TAB_BAR_SUPPORTED } from '@/app/lib/glassTabBar';
import ArrowLeftIcon from '@/assets/images/arrow-left.svg';
import ExpandIcon from '@/assets/images/expand.svg';
import CloseIcon from '@/assets/images/modal-close.svg';
import PencilIcon from '@/assets/images/pencil.svg';
import { GlassView } from 'expo-glass-effect';
import { SymbolView, type SFSymbol } from 'expo-symbols';
import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

const SIZE = 44;
// theme-exempt: the buttons are dark in both themes (file header).
const ICON_COLOR = '#FFFFFF';
const FALLBACK_FILL = '#28292C';
const FALLBACK_RIM = 'rgba(255,255,255,0.1)';

type Kind = 'back' | 'close' | 'edit' | 'expand';

const ICONS: Record<
  Kind,
  { symbol: SFSymbol; size: number; label: string; Fallback: typeof ArrowLeftIcon; inkSize: number }
> = {
  back: { symbol: 'arrow.left', size: 20, label: 'Back', Fallback: ArrowLeftIcon, inkSize: 22 },
  // modal-close.svg is drawn edge to edge; 13 matches xmark's ink at 17pt.
  close: { symbol: 'xmark', size: 17, label: 'Close', Fallback: CloseIcon, inkSize: 13 },
  edit: { symbol: 'pencil', size: 18, label: 'Edit', Fallback: PencilIcon, inkSize: 18 },
  expand: {
    symbol: 'arrow.up.left.and.arrow.down.right',
    size: 17,
    label: 'View fullscreen',
    Fallback: ExpandIcon,
    inkSize: 18,
  },
};

export default function HeaderButton({
  type,
  onPress,
  accessibilityLabel,
  style,
}: {
  type: Kind;
  onPress: () => void;
  /** Overrides the default ("Back", "Close", ...) when the screen can say more. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { symbol, size, label, Fallback, inkSize } = ICONS[type];
  const icon = (
    <SymbolView
      name={symbol}
      size={size}
      weight="medium"
      tintColor={ICON_COLOR}
      fallback={<Fallback width={inkSize} height={inkSize} color={ICON_COLOR} />}
    />
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={style}
    >
      {({ pressed }) =>
        GLASS_TAB_BAR_SUPPORTED ? (
          <GlassView style={styles.circle} isInteractive colorScheme="dark">
            {icon}
          </GlassView>
        ) : (
          <View style={[styles.circle, styles.fallback, pressed && styles.pressed]}>{icon}</View>
        )
      }
    </Pressable>
  );
}

/** The button's edge, for screens that lay out around it. */
export const HEADER_BUTTON_SIZE = SIZE;

const styles = StyleSheet.create({
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    // GlassView clips its own shape; the fallback needs this for the rim.
    overflow: 'hidden',
  },
  fallback: {
    backgroundColor: FALLBACK_FILL,
    borderWidth: 1,
    borderColor: FALLBACK_RIM,
  },
  pressed: { opacity: 0.6 },
});
