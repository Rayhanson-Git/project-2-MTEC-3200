import { Image, StyleSheet, View } from 'react-native';

const portrait = require('../assets/campus-handoff-portrait.jpg');
const portraitRatio = 704 / 880;

export function artworkSize(viewportWidth: number, fontScale: number) {
  if (viewportWidth < 280 || fontScale > 1.4) return 0;
  return Math.min(120, Math.round((viewportWidth - 36) * 0.37));
}

export function HandoffArtwork({ width }: { width: number }) {
  const height = Math.round(width / portraitRatio);
  return (
    <View accessible={false} style={[styles.frame, { width, height }]}>
      <Image accessible={false} source={portrait} resizeMode="contain"
        style={[styles.image, { width, height }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flexGrow: 0, flexShrink: 0, overflow: 'hidden', borderRadius: 12, backgroundColor: '#13261F' },
  image: { position: 'absolute', top: 0, left: 0 },
});
