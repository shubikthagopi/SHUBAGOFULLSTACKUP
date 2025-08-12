import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SetupScreen from './src/screens/SetupScreen';
import ScoringScreen from './src/screens/ScoringScreen';
import ScorecardScreen from './src/screens/ScorecardScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator>
        <Stack.Screen name="Setup" component={SetupScreen} options={{ title: 'Setup' }} />
        <Stack.Screen name="Score" component={ScoringScreen} options={{ title: 'Scoring' }} />
        <Stack.Screen name="Scorecard" component={ScorecardScreen} options={{ title: 'Scorecard' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
