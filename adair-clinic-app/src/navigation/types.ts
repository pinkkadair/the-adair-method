export type RootStackParamList = {
  Home: undefined;
  AccountAuth: { returnTo?: 'Portal' };
  ScreenerIntro: undefined;
  ScreenerQuestions: undefined;
  ScreenerResults: { responses: Record<string, number> };
  FullQuestionnaire: undefined;
  Visualization: undefined;
  AssessmentResults: undefined;
  Booking: undefined;
  Portal: undefined;
  Provider: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> = {
  navigation: import('@react-navigation/native-stack').NativeStackNavigationProp<RootStackParamList, T>;
  route: import('@react-navigation/native').RouteProp<RootStackParamList, T>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
