import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { palette } from '../theme/tokens';
import { HomeScreen } from '../screens/HomeScreen';
import { PortalScreen } from '../screens/PortalScreen';
import { ProviderScreen } from '../screens/ProviderScreen';
import { ScreenerIntroScreen } from '../screens/ScreenerIntroScreen';
import { ScreenerQuestionsScreen } from '../screens/ScreenerQuestionsScreen';
import { ScreenerResultsScreen } from '../screens/ScreenerResultsScreen';
import { FullQuestionnaireScreen } from '../screens/FullQuestionnaireScreen';
import { VisualizationScreen } from '../screens/VisualizationScreen';
import { AssessmentResultsScreen } from '../screens/AssessmentResultsScreen';
import { BookingScreen } from '../screens/BookingScreen';
import { AccountAuthScreen } from '../screens/AccountAuthScreen';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: palette.background,
    card: palette.background,
    text: palette.cream,
    border: palette.borderGold,
    primary: palette.gold,
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="AccountAuth" component={AccountAuthScreen} />
        <Stack.Screen name="ScreenerIntro" component={ScreenerIntroScreen} />
        <Stack.Screen name="ScreenerQuestions" component={ScreenerQuestionsScreen} />
        <Stack.Screen name="ScreenerResults" component={ScreenerResultsScreen} />
        <Stack.Screen name="FullQuestionnaire" component={FullQuestionnaireScreen} />
        <Stack.Screen name="Visualization" component={VisualizationScreen} />
        <Stack.Screen name="AssessmentResults" component={AssessmentResultsScreen} />
        <Stack.Screen name="Booking" component={BookingScreen} />
        <Stack.Screen name="Portal" component={PortalScreen} />
        <Stack.Screen name="Provider" component={ProviderScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
