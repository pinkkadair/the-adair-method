import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
export function MeshBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['rgba(201,169,110,0.14)', 'transparent', 'rgba(201,169,110,0.08)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.blob1}
      />
      <LinearGradient
        colors={['transparent', 'rgba(201,169,110,0.1)', 'transparent']}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.blob2}
      />
      <LinearGradient
        colors={['rgba(201,169,110,0.06)', 'transparent']}
        style={styles.blob3}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blob1: {
    position: 'absolute',
    top: '8%',
    left: '-15%',
    width: 320,
    height: 320,
    borderRadius: 160,
    opacity: 0.9,
  },
  blob2: {
    position: 'absolute',
    top: '42%',
    right: '-20%',
    width: 280,
    height: 280,
    borderRadius: 140,
    opacity: 0.85,
  },
  blob3: {
    position: 'absolute',
    bottom: '5%',
    left: '25%',
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.75,
  },
});
