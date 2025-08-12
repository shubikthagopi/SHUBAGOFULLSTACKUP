import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { useScoreStore } from '../store/scoreStore';
import type { TeamSide } from '../types';

export default function SetupScreen({ navigation }: any) {
  const initializeMatch = useScoreStore((s) => s.initializeMatch);

  const [teamAName, setTeamAName] = useState('Team A');
  const [teamBName, setTeamBName] = useState('Team B');
  const [teamAPlayersText, setTeamAPlayersText] = useState('A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11');
  const [teamBPlayersText, setTeamBPlayersText] = useState('B1, B2, B3, B4, B5, B6, B7, B8, B9, B10, B11');
  const [battingFirst, setBattingFirst] = useState<TeamSide>('A');
  const [maxOvers, setMaxOvers] = useState<string>('10');

  const startMatch = () => {
    const teamAPlayers = teamAPlayersText.split(',').map(s => s.trim()).filter(Boolean);
    const teamBPlayers = teamBPlayersText.split(',').map(s => s.trim()).filter(Boolean);

    if (teamAPlayers.length < 2 || teamBPlayers.length < 2) {
      Alert.alert('Need players', 'Each team should have at least 2 players.');
      return;
    }

    initializeMatch({
      teamAName,
      teamBName,
      teamAPlayers,
      teamBPlayers,
      battingFirst,
      maxOvers: Number.isNaN(Number(maxOvers)) ? undefined : Number(maxOvers),
    });

    navigation.replace('Score');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Manual Scorecard Setup</Text>

      <Text style={styles.label}>Team A name</Text>
      <TextInput style={styles.input} value={teamAName} onChangeText={setTeamAName} />

      <Text style={styles.label}>Team A players (comma-separated)</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={teamAPlayersText}
        onChangeText={setTeamAPlayersText}
        multiline
      />

      <Text style={styles.label}>Team B name</Text>
      <TextInput style={styles.input} value={teamBName} onChangeText={setTeamBName} />

      <Text style={styles.label}>Team B players (comma-separated)</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={teamBPlayersText}
        onChangeText={setTeamBPlayersText}
        multiline
      />

      <Text style={styles.label}>Batting first</Text>
      <View style={styles.row}>
        <Pressable style={[styles.toggle, battingFirst==='A' && styles.toggleOn]} onPress={() => setBattingFirst('A')}>
          <Text style={styles.toggleText}>Team A</Text>
        </Pressable>
        <Pressable style={[styles.toggle, battingFirst==='B' && styles.toggleOn]} onPress={() => setBattingFirst('B')}>
          <Text style={styles.toggleText}>Team B</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>Max overs (optional)</Text>
      <TextInput style={styles.input} value={maxOvers} onChangeText={setMaxOvers} keyboardType="numeric" />

      <Pressable style={styles.startButton} onPress={startMatch}>
        <Text style={styles.startText}>Start match</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    opacity: 0.8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginTop: 6,
    backgroundColor: 'white',
  },
  multiline: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  row: { flexDirection: 'row', gap: 12, marginTop: 6 },
  toggle: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  toggleOn: {
    backgroundColor: '#e8f0ff',
    borderColor: '#86a8ff',
  },
  toggleText: { fontWeight: '500' },
  startButton: {
    backgroundColor: '#1f6feb',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  startText: { color: 'white', fontWeight: '600' },
});