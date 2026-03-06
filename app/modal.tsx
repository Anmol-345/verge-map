import { Link, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function ModalScreen() {
  // Optional: caller can pass ?reason=permission via router.push('/modal?reason=permission')
  const { reason } = useLocalSearchParams<{ reason?: string }>();

  const isPermission = reason === 'permission';

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{isPermission ? '🔒' : '📍'}</Text>
      <Text style={styles.title}>
        {isPermission ? 'Location Permission Denied' : 'You are not on campus'}
      </Text>
      <Text style={styles.body}>
        {isPermission
          ? 'This app needs location access to show your position on the map. Please enable it in your device Settings.'
          : 'Your GPS coordinates are outside the campus area. Move closer to the venue to see your position on the map.'}
      </Text>
      <Link href="/" dismissTo style={styles.link}>
        <Text style={styles.linkText}>Go back to Map</Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    backgroundColor: '#0a0a0a',
  },
  icon: {
    fontSize: 52,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 12,
  },
  body: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  link: {
    backgroundColor: 'rgba(255, 0, 255, 0.25)',
    borderWidth: 1,
    borderColor: '#FF00FF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  linkText: {
    color: '#FF00FF',
    fontSize: 15,
    fontWeight: '600',
  },
});
