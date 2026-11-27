import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Hozirkku.</Text>
        <Text style={styles.subtitle}>
          Ertaga emas. Keyin emas. Hozir.
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Bugungi vazifalar</Text>
        <Text style={styles.description}>
          Har kuni o‘zingning yaxshiroq versiyang bo‘l.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingHorizontal: 24,
  },
  header: {
    paddingTop: 24,
    paddingBottom: 30,
  },
  logo: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFC107',
  },
  subtitle: {
    fontSize: 14,
    color: '#999999',
    marginTop: 8,
  },
  content: {
    marginTop: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  description: {
    fontSize: 15,
    color: '#999999',
    marginTop: 10,
  },
});