import { Image, StyleSheet, View } from 'react-native';

const mediaLab = require('../assets/media-lab-shelf.jpg');

export function HandoffArtwork() {
  return (
    <View accessible={false} style={styles.frame}>
      <Image accessible={false} source={mediaLab} resizeMode="cover" style={styles.image} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 3, flexShrink: 0, overflow: 'hidden', borderRadius: 12, backgroundColor: '#163B43' },
  image: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
});
