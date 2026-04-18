import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MeshBackground } from '../components/MeshBackground';
import { useAppState } from '../context/AppStateContext';
import { SCREENER_SECTIONS } from '../data/screenerSections';
import { getScreenerExpectedKeys, isScreenerComplete } from '../lib/questionnaireMeta';
import type { RootStackParamList } from '../navigation/types';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ScreenerQuestions'>;
};

const SEVERITIES = [2, 1, 0] as const;

export function ScreenerQuestionsScreen({ navigation }: Props) {
  const { setScreenerResponses } = useAppState();
  const [currentSection, setCurrentSection] = useState(0);
  const [responses, setResponses] = useState<Record<string, number>>({});
  const responsesRef = useRef(responses);
  responsesRef.current = responses;

  useEffect(() => {
    setScreenerResponses(responses);
  }, [responses, setScreenerResponses]);

  const section = SCREENER_SECTIONS[currentSection];
  const sectionCount = SCREENER_SECTIONS.length;

  const progress = useMemo(() => ((currentSection + 1) / sectionCount) * 100, [currentSection, sectionCount]);

  const answerKey = useCallback((idx: number) => `screener-${currentSection}-${idx}`, [currentSection]);

  const onAnswer = (questionIdx: number, value: number) => {
    const key = answerKey(questionIdx);
    setResponses((prev) => ({ ...prev, [key]: value }));
  };

  const goNext = () => {
    const unansweredIdx = section.questions.findIndex(
      (_, idx) => !Object.prototype.hasOwnProperty.call(responses, answerKey(idx)),
    );
    if (unansweredIdx !== -1) {
      Alert.alert('Answer each question', 'Please select an answer for every question in this section before continuing.');
      return;
    }
    if (currentSection < sectionCount - 1) {
      setCurrentSection((s) => s + 1);
    } else {
      const all = responsesRef.current;
      if (!isScreenerComplete(all)) {
        Alert.alert(
          'Incomplete screener',
          `Please answer all ${getScreenerExpectedKeys().length} questions. You can use Previous to review earlier sections.`,
        );
        return;
      }
      navigation.navigate('ScreenerResults', { responses: all });
    }
  };

  const goPrev = () => {
    if (currentSection > 0) {
      setCurrentSection((s) => s - 1);
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.root}>
      <MeshBackground />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.sectionLabel}>
            Section {currentSection + 1} of {sectionCount}
          </Text>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>

          {section.questions.map((question, idx) => {
            const options =
              'yesno' in question && question.yesno
                ? (['Yes', 'Unsure', 'No'] as const)
                : (['Yes', 'Sometimes', 'No'] as const);
            return (
              <View key={question.text} style={styles.questionBlock}>
                <Text style={styles.questionText}>{question.text}</Text>
                <View style={styles.optionsRow}>
                  {options.map((label, optionIdx) => {
                    const value = SEVERITIES[optionIdx];
                    const selected = responses[answerKey(idx)] === value;
                    return (
                      <Pressable
                        key={label}
                        style={[styles.option, selected && styles.optionSelected]}
                        onPress={() => onAnswer(idx, value)}
                      >
                        <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}

          <View style={styles.navRow}>
            <Pressable
              style={[styles.navBtn, styles.navBtnGhost, currentSection === 0 && styles.navBtnDisabled]}
              onPress={goPrev}
              disabled={currentSection === 0}
            >
              <Text style={[styles.navBtnGhostText, currentSection === 0 && styles.navBtnDisabledText]}>
                Previous
              </Text>
            </Pressable>
            <Pressable style={[styles.navBtn, styles.navBtnPrimary]} onPress={goNext}>
              <Text style={styles.navBtnPrimaryText}>{currentSection === sectionCount - 1 ? 'See results' : 'Next'}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.background,
  },
  safe: {
    flex: 1,
  },
  scroll: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 2,
  },
  sectionLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 13,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: palette.gold,
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    color: palette.cream,
    marginBottom: spacing.md,
  },
  progressTrack: {
    height: 4,
    backgroundColor: 'rgba(201,169,110,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: spacing.xl,
  },
  progressFill: {
    height: '100%',
    backgroundColor: palette.gold,
  },
  questionBlock: {
    marginBottom: spacing.xl,
  },
  questionText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 17,
    lineHeight: 24,
    color: palette.cream,
    marginBottom: spacing.md,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  option: {
    flexGrow: 1,
    minWidth: '28%',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: palette.gold,
    alignItems: 'center',
  },
  optionSelected: {
    backgroundColor: palette.gold,
  },
  optionText: {
    fontFamily: fonts.bodySemi,
    fontSize: 15,
    color: palette.gold,
  },
  optionTextSelected: {
    color: palette.background,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  navBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  navBtnPrimary: {
    backgroundColor: palette.gold,
  },
  navBtnPrimaryText: {
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: palette.background,
  },
  navBtnGhost: {
    backgroundColor: 'rgba(201,169,110,0.2)',
  },
  navBtnGhostText: {
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: palette.gold,
  },
  navBtnDisabled: {
    opacity: 0.45,
  },
  navBtnDisabledText: {
    color: 'rgba(201,169,110,0.5)',
  },
});
