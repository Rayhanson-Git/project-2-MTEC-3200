import { Image, StyleSheet } from 'react-native';

export function HandoffArtwork() {
  return (
    <Image
      accessible={false}
      source={require('../assets/campus-handoff-portrait.jpg')}
      resizeMode="contain"
      style={styles.artwork}
    />
  );
}

const styles = StyleSheet.create({
  artwork: { width: '100%', aspectRatio: 704 / 880, borderRadius: 18, backgroundColor: '#13261F' },
});
