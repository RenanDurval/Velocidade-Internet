```
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { useState } from 'react';
import { 
  measurePingAndJitter, 
  measureDownloadSpeed, 
  measureUploadSpeed, 
  SpeedMeasurement,
  calculateGamingScore
} from '@speedtest-gaming/core';

export default function App() {
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");
  const [phase, setPhase] = useState("");
  const [dlSpeed, setDlSpeed] = useState(0);
  const [ulSpeed, setUlSpeed] = useState(0);
  const [ping, setPing] = useState(0);
  const [jitter, setJitter] = useState(0);
  const [score, setScore] = useState("");

  const runTest = async () => {
    if (status === "running") return;
    setStatus("running");
    
    // Ping/Jitter
    setPhase("PING");
    const pingRes = await measurePingAndJitter('https://1.1.1.1', 5);
    setPing(Math.round(pingRes.avgPing));
    setJitter(Math.round(pingRes.jitter));

    // Download
    setPhase("DOWNLOAD");
    const down = await measureDownloadSpeed((p: SpeedMeasurement) => setDlSpeed(p.speedMbps));
    setDlSpeed(down);

    // Upload
    setPhase("UPLOAD");
    const up = await measureUploadSpeed((p: SpeedMeasurement) => setUlSpeed(p.speedMbps));
    setUlSpeed(up);

    setScore(calculateGamingScore(pingRes.avgPing, pingRes.jitter, down));
    setPhase("DONE");
    setStatus("done");
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
        <Text style={styles.title}>SPEEDTEST</Text>
        <Text style={styles.subtitle}>GAMING EDITION</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {score ? (
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>{score}</Text>
          </View>
        ) : null}

        <View style={styles.statsGrid}>
          <View style={styles.card}>
            <Text style={styles.label}>PING</Text>
            <Text style={[styles.value, { color: '#00ff41' }]}>{ping} <Text style={styles.unit}>ms</Text></Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>JITTER</Text>
            <Text style={[styles.value, { color: '#facc15' }]}>{jitter} <Text style={styles.unit}>ms</Text></Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>DOWNLOAD</Text>
            <Text style={[styles.value, { color: '#00f3ff' }]}>{dlSpeed.toFixed(1)} <Text style={styles.unit}>Mbps</Text></Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>UPLOAD</Text>
            <Text style={[styles.value, { color: '#bd00ff' }]}>{ulSpeed.toFixed(1)} <Text style={styles.unit}>Mbps</Text></Text>
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.button, status === 'running' && styles.buttonDisabled]} 
          onPress={runTest}
          disabled={status === 'running'}
        >
          <Text style={styles.buttonText}>
            {status === 'running' ? phase : "START"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    marginTop: 60,
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 14,
    color: '#00ff41',
    letterSpacing: 4,
    marginTop: 5,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  scoreContainer: {
    marginBottom: 30,
    padding: 15,
    backgroundColor: 'rgba(0, 255, 65, 0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#00ff41',
  },
  scoreText: {
    color: '#00ff41',
    fontWeight: 'bold',
    fontSize: 18,
    letterSpacing: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
    marginBottom: 50,
  },
  card: {
    width: 140,
    height: 100,
    backgroundColor: '#111',
    borderRadius: 15,
    width: '100%',
    alignItems: 'center',
    marginBottom: 40,
    borderWidth: 1,
    borderColor: '#333'
  },
  label: {
    color: '#666',
    fontSize: 12,
    letterSpacing: 1,
    marginBottom: 10
  },
  value: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold'
  },
  button: {
    backgroundColor: '#1a1a1a',
    borderColor: '#00ff41',
    borderWidth: 2,
    width: 200,
    height: 200,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center'
  },
  buttonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold'
  }
});
