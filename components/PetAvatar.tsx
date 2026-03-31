import React from 'react';
import { View, Image, StyleSheet, type ViewStyle, type ImageStyle } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { colors, radius } from '../theme';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';
type Species = 'dog' | 'cat' | 'other';

const SIZE_MAP: Record<AvatarSize, number> = {
  sm:  56,
  md:  80,
  lg: 112,
  xl: 144,
  '2xl': 120,
};

interface PetAvatarProps {
  uri?: string | null;
  name?: string;
  species?: Species;
  size?: AvatarSize;
  style?: ViewStyle;
}

export function PetAvatar({
  uri,
  name,
  species = 'dog',
  size = 'md',
  style,
}: PetAvatarProps) {
  const px = SIZE_MAP[size];

  const containerStyle: ImageStyle = {
    width: px,
    height: px,
    borderRadius: px / 2,
    overflow: 'hidden',
  };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[containerStyle, style as ImageStyle]}
        accessibilityLabel={name ? `${name}'s photo` : 'Pet photo'}
      />
    );
  }

  return (
    <View
      style={[
        containerStyle,
        styles.placeholder,
        style,
      ]}
    >
      <IllustrationSVG species={species} size={px} />
    </View>
  );
}

function IllustrationSVG({ species, size }: { species: Species; size: number }) {
  const s = size * 0.75; // inner illustration size
  if (species === 'cat') return <CatSVG size={s} />;
  if (species === 'other') return <PawSVG size={s} />;
  return <DogSVG size={s} />;
}

function DogSVG({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* Body */}
      <Ellipse cx="50" cy="72" rx="28" ry="22" fill="#D4B896" />
      {/* Head */}
      <Circle cx="50" cy="38" r="26" fill="#E2C9A8" />
      {/* Left ear */}
      <Ellipse cx="28" cy="20" rx="11" ry="16" fill="#C4A07A" transform="rotate(-20, 28, 20)" />
      {/* Right ear */}
      <Ellipse cx="72" cy="20" rx="11" ry="16" fill="#C4A07A" transform="rotate(20, 72, 20)" />
      {/* Eyes */}
      <Circle cx="41" cy="35" r="5" fill="#2C1A0E" />
      <Circle cx="59" cy="35" r="5" fill="#2C1A0E" />
      <Circle cx="43" cy="33" r="1.8" fill="white" opacity={0.7} />
      <Circle cx="61" cy="33" r="1.8" fill="white" opacity={0.7} />
      {/* Snout */}
      <Ellipse cx="50" cy="46" rx="12" ry="9" fill="#C8A882" />
      {/* Nose */}
      <Ellipse cx="50" cy="42" rx="6" ry="4" fill="#6B4226" />
      {/* Mouth */}
      <Path
        d="M44 49 Q50 54 56 49"
        stroke="#6B4226"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Collar */}
      <Path
        d="M30 60 Q50 65 70 60"
        stroke="#4A3728"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx="50" cy="65" r="4" fill="#C4714A" />
    </Svg>
  );
}

function CatSVG({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* Body */}
      <Ellipse cx="50" cy="74" rx="26" ry="20" fill="#A8A8B8" />
      {/* Head */}
      <Circle cx="50" cy="40" r="26" fill="#B8B8C8" />
      {/* Left ear */}
      <Path d="M26 22 L18 4 L36 18 Z" fill="#A8A8B8" />
      <Path d="M27 21 L22 8 L34 19 Z" fill="#F8A8B8" />
      {/* Right ear */}
      <Path d="M74 22 L82 4 L64 18 Z" fill="#A8A8B8" />
      <Path d="M73 21 L78 8 L66 19 Z" fill="#F8A8B8" />
      {/* Eyes */}
      <Ellipse cx="40" cy="38" rx="5" ry="6" fill="#4A6741" />
      <Ellipse cx="60" cy="38" rx="5" ry="6" fill="#4A6741" />
      <Ellipse cx="40" cy="38" rx="2.5" ry="5" fill="#1A1A2A" />
      <Ellipse cx="60" cy="38" rx="2.5" ry="5" fill="#1A1A2A" />
      <Circle cx="41" cy="36" r="1.2" fill="white" />
      <Circle cx="61" cy="36" r="1.2" fill="white" />
      {/* Nose */}
      <Path d="M50 47 L47 50 L53 50 Z" fill="#E88AA0" />
      {/* Whiskers */}
      <Path d="M22 48 L42 49" stroke="#888" strokeWidth="1" opacity={0.6} />
      <Path d="M22 52 L42 52" stroke="#888" strokeWidth="1" opacity={0.6} />
      <Path d="M58 49 L78 48" stroke="#888" strokeWidth="1" opacity={0.6} />
      <Path d="M58 52 L78 52" stroke="#888" strokeWidth="1" opacity={0.6} />
    </Svg>
  );
}

function PawSVG({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx="50" cy="55" r="18" fill="#C8A882" />
      <Circle cx="32" cy="36" r="10" fill="#C8A882" />
      <Circle cx="68" cy="36" r="10" fill="#C8A882" />
      <Circle cx="22" cy="52" r="8" fill="#C8A882" />
      <Circle cx="78" cy="52" r="8" fill="#C8A882" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: colors.beige,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
});
