import { Image, StyleSheet } from 'react-native';

export function HandoffArtwork() {
  return (
    <Image
      accessible={false}
      source={require('../assets/campus-handoff.jpg')}
      resizeMode="cover"
      style={styles.artwork}
    />
  );
}

const styles = StyleSheet.create({
  artwork: { width: '100%', aspectRatio: 2.12, borderRadius: 18, backgroundColor: '#123e34' },
});
