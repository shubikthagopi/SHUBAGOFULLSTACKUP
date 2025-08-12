import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Modal, FlatList } from 'react-native';
import { useScoreStore } from '../store/scoreStore';
import { formatBowlerOvers } from '../types';

function Section({ title, children }: any) {
  return (
    <View style={{ marginVertical: 8 }}>
      <Text style={{ fontWeight: '600', marginBottom: 6 }}>{title}</Text>
      {children}
    </View>
  );
}

export default function ScoringScreen({ navigation }: any) {
  const store = useScoreStore();
  const innings = store.innings;
  const [selectingBowler, setSelectingBowler] = useState(false);
  const [selectingBatter, setSelectingBatter] = useState<'striker' | 'non'>();

  const battingTeam = innings?.battingSide === 'A' ? store.teamA : store.teamB;
  const bowlingTeam = innings?.bowlingSide === 'A' ? store.teamA : store.teamB;

  const striker = useMemo(() => battingTeam?.players.find(p => p.id === innings?.strikerId) || null, [battingTeam, innings?.strikerId]);
  const nonStriker = useMemo(() => battingTeam?.players.find(p => p.id === innings?.nonStrikerId) || null, [battingTeam, innings?.nonStrikerId]);
  const bowler = useMemo(() => bowlingTeam?.players.find(p => p.id === innings?.currentBowlerId) || null, [bowlingTeam, innings?.currentBowlerId]);

  if (!innings) {
    return (
      <View style={styles.center}> 
        <Text>No match configured.</Text>
        <Pressable style={styles.primaryBtn} onPress={() => navigation.replace('Setup')}><Text style={styles.primaryBtnText}>Setup</Text></Pressable>
      </View>
    );
  }

  const batStats = striker ? battingTeam!.batterStatsById[striker.id] : undefined;
  const nonStats = nonStriker ? battingTeam!.batterStatsById[nonStriker.id] : undefined;
  const bowlStats = bowler ? bowlingTeam!.bowlerStatsById[bowler.id] : undefined;

  const overBalls = innings.currentOverLog.map((e) => e.notation).join(' ');

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{battingTeam?.name} vs {bowlingTeam?.name}</Text>
      <Text style={styles.score}>{innings.totalRuns}/{innings.wickets} ({innings.overNumber}.{innings.legalBallsInCurrentOver})</Text>
      <Text style={styles.overRow}>This over: {overBalls || '-'}</Text>

      <Section title="Batters">
        <View style={styles.rowBetween}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Striker</Text>
            <Text style={styles.cardName}>{striker?.name || '-'}</Text>
            {batStats && (
              <Text style={styles.cardStats}>{batStats.runs} ({batStats.balls}) 4s:{batStats.fours} 6s:{batStats.sixes}</Text>
            )}
            <Pressable style={styles.smallBtn} onPress={() => setSelectingBatter('striker')}><Text>Change</Text></Pressable>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Non-striker</Text>
            <Text style={styles.cardName}>{nonStriker?.name || '-'}</Text>
            {nonStats && (
              <Text style={styles.cardStats}>{nonStats.runs} ({nonStats.balls}) 4s:{nonStats.fours} 6s:{nonStats.sixes}</Text>
            )}
            <Pressable style={styles.smallBtn} onPress={() => setSelectingBatter('non')}><Text>Change</Text></Pressable>
          </View>
        </View>
      </Section>

      <Section title="Bowler">
        <View style={styles.rowBetween}>
          <View style={[styles.card, {flex:1}]}> 
            <Text style={styles.cardTitle}>Current bowler</Text>
            <Text style={styles.cardName}>{bowler?.name || '-'}</Text>
            {bowlStats && (
              <Text style={styles.cardStats}>{formatBowlerOvers(bowlStats.balls)} • {bowlStats.wickets}/{bowlStats.runsConceded}</Text>
            )}
            <Pressable style={styles.smallBtn} onPress={() => setSelectingBowler(true)}><Text>Change</Text></Pressable>
          </View>
        </View>
      </Section>

      <Section title="Scoring">
        <View style={styles.grid}>
          {[0,1,2,3,4,6].map((r) => (
            <Pressable key={r} style={styles.gridBtn} onPress={() => store.recordRun(r)}>
              <Text style={styles.gridBtnText}>{r}</Text>
            </Pressable>
          ))}
          {['W','WD','NB','B1','B2','LB1','LB2'].map((k) => (
            <Pressable key={k} style={styles.gridBtn} onPress={() => {
              if (k==='W') store.recordWicket();
              else if (k==='WD') store.recordExtra('WD', 0);
              else if (k==='NB') store.recordExtra('NB', 0);
              else if (k.startsWith('B')) store.recordExtra('B', Number(k.slice(1)));
              else if (k.startsWith('LB')) store.recordExtra('LB', Number(k.slice(2)));
            }}>
              <Text style={styles.gridBtnText}>{k}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.row}>
          <Pressable style={styles.secondaryBtn} onPress={() => store.swapStrike()}><Text>Swap strike</Text></Pressable>
          <Pressable style={styles.secondaryBtn} onPress={() => store.endOver()}><Text>End over</Text></Pressable>
          <Pressable style={styles.secondaryBtn} onPress={() => store.undoLast()}><Text>Undo</Text></Pressable>
        </View>
      </Section>

      <View style={styles.row}>
        <Pressable style={styles.linkBtn} onPress={() => navigation.navigate('Scorecard')}>
          <Text style={styles.linkBtnText}>View Scorecard →</Text>
        </Pressable>
      </View>

      <Modal visible={!!selectingBatter} transparent animationType="slide" onRequestClose={() => setSelectingBatter(undefined)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Select {selectingBatter === 'striker' ? 'Striker' : 'Non-striker'}</Text>
            <FlatList
              data={battingTeam?.players || []}
              keyExtractor={(item) => item.id}
              renderItem={({item}) => (
                <Pressable style={styles.modalItem} onPress={() => {
                  if (selectingBatter === 'striker') store.setStriker(item.id); else store.setNonStriker(item.id);
                  setSelectingBatter(undefined);
                }}>
                  <Text>{item.name}</Text>
                </Pressable>
              )}
            />
            <Pressable style={styles.modalClose} onPress={() => setSelectingBatter(undefined)}><Text>Close</Text></Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={selectingBowler} transparent animationType="slide" onRequestClose={() => setSelectingBowler(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Select Bowler</Text>
            <FlatList
              data={bowlingTeam?.players || []}
              keyExtractor={(item) => item.id}
              renderItem={({item}) => (
                <Pressable style={styles.modalItem} onPress={() => { store.setBowler(item.id); setSelectingBowler(false); }}>
                  <Text>{item.name}</Text>
                </Pressable>
              )}
            />
            <Pressable style={styles.modalClose} onPress={() => setSelectingBowler(false)}><Text>Close</Text></Pressable>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  title: { fontSize: 18, fontWeight: '600' },
  score: { fontSize: 24, fontWeight: '700', marginTop: 4 },
  overRow: { marginTop: 4, opacity: 0.8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  row: { flexDirection: 'row', gap: 12, marginTop: 12, flexWrap: 'wrap' },
  card: { padding: 12, borderWidth: 1, borderColor: '#eee', borderRadius: 10, width: '48%' },
  cardTitle: { opacity: 0.8 },
  cardName: { fontWeight: '600', marginTop: 4 },
  cardStats: { marginTop: 4, opacity: 0.8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  gridBtn: { width: '22%', aspectRatio: 1, backgroundColor: '#f3f4f6', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  gridBtnText: { fontSize: 16, fontWeight: '600' },
  secondaryBtn: { borderWidth: 1, borderColor: '#ddd', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8 },
  primaryBtn: { backgroundColor: '#1f6feb', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, marginTop: 12 },
  primaryBtnText: { color: 'white', fontWeight: '600' },
  linkBtn: { paddingVertical: 10 },
  linkBtnText: { color: '#1f6feb', fontWeight: '600' },
  smallBtn: { marginTop: 8, borderWidth: 1, borderColor: '#ddd', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6, alignSelf: 'flex-start' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 16 },
  modalCard: { backgroundColor: 'white', borderRadius: 12, padding: 12, maxHeight: '80%' },
  modalTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  modalItem: { paddingVertical: 10 },
  modalClose: { marginTop: 10, alignSelf: 'flex-end' },
});