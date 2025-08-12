import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useScoreStore } from '../store/scoreStore';
import { formatBowlerOvers } from '../types';

function StatRow({ left, right }: { left: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={styles.rowBetween}>
      <Text>{left}</Text>
      <Text style={{ opacity: 0.8 }}>{right}</Text>
    </View>
  );
}

export default function ScorecardScreen({ navigation }: any) {
  const store = useScoreStore();
  const innings = store.innings;
  if (!innings) {
    return (
      <View style={styles.center}> 
        <Text>No match configured.</Text>
        <Pressable style={styles.primaryBtn} onPress={() => navigation.replace('Setup')}><Text style={styles.primaryBtnText}>Setup</Text></Pressable>
      </View>
    );
  }

  const battingTeam = innings.battingSide === 'A' ? store.teamA : store.teamB;
  const bowlingTeam = innings.bowlingSide === 'A' ? store.teamA : store.teamB;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Scorecard</Text>

      <Text style={styles.sectionTitle}>{battingTeam.name} Batting</Text>
      <View style={styles.card}>
        {battingTeam.players.map((p) => {
          const s = battingTeam.batterStatsById[p.id];
          const status = s.isOut ? `out (${s.dismissal || '-'})` : 'not out';
          return (
            <StatRow key={p.id} left={`${p.name} - ${status}`} right={`${s.runs} (${s.balls}) 4s:${s.fours} 6s:${s.sixes}`} />
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>{bowlingTeam.name} Bowling</Text>
      <View style={styles.card}>
        {bowlingTeam.players.map((p) => {
          const s = bowlingTeam.bowlerStatsById[p.id];
          if (!s) return null;
          return (
            <StatRow key={p.id} left={p.name} right={`${formatBowlerOvers(s.balls)}  W:${s.wickets}  R:${s.runsConceded}`} />
          );
        })}
      </View>

      <View style={styles.row}>
        <Pressable style={styles.secondaryBtn} onPress={() => navigation.goBack()}><Text>Back</Text></Pressable>
        <Pressable style={styles.dangerBtn} onPress={() => store.resetAll()}><Text style={styles.dangerBtnText}>Reset match</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  sectionTitle: { fontWeight: '600', marginTop: 12, marginBottom: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 6 },
  row: { flexDirection: 'row', gap: 12, marginTop: 16 },
  card: { borderWidth: 1, borderColor: '#eee', borderRadius: 10, padding: 12 },
  primaryBtn: { backgroundColor: '#1f6feb', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, marginTop: 12 },
  primaryBtnText: { color: 'white', fontWeight: '600' },
  secondaryBtn: { borderWidth: 1, borderColor: '#ddd', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8 },
  dangerBtn: { backgroundColor: '#dc2626', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8 },
  dangerBtnText: { color: 'white', fontWeight: '600' },
});