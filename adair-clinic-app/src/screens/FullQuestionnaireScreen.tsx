import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MeshBackground } from '../components/MeshBackground';
import { useAppState } from '../context/AppStateContext';
import { FULL_CATEGORIES } from '../data/fullCategories';
import type { RootStackParamList } from '../navigation/types';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'FullQuestionnaire'>;
};

const SEVERITY_VALUES = [0, 1, 2, 3, 4] as const;
const SEVERITY_LABELS = ['None', 'Mild', 'Moderate', 'Significant', 'Severe'] as const;
const YESNO_VALUES = [2, 1, 0] as const;
const YESNO_LABELS = ['Yes', 'Unsure', 'No'] as const;

export function FullQuestionnaireScreen({ navigation }: Props) {
  const { setFullResponses } = useAppState();
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [local, setLocal] = useState<Record<string, number>>({});

  const category = FULL_CATEGORIES[categoryIndex];
  const total = FULL_CATEGORIES.length;

  const progress = useMemo(() => ((categoryIndex + 1) / total) * 100, [categoryIndex, total]);

  const answerKey = useCallback((idx: number) => `full-${category.id}-${idx}`, [category.id]);

  const onAnswer = (questionIdx: number, value: number) => {
    const key = answerKey(questionIdx);
    setLocal((prev) => ({ ...prev, [key]: value }));
    setFullResponses((prev) => ({ ...prev, [key]: value }));
  };

  const goNext = () => {
    const unansweredIdx = category.questions.findIndex(
      (_, idx) => !Object.prototype.hasOwnProperty.call(local, answerKey(idx)),
    );
    if (unansweredIdx !== -1) {
      Alert.alert(
        'Answer each question',
        'Please select a response for every question in this section before continuing.',
      );
      return;
    }
    if (categoryIndex < total - 1) {
      setCategoryIndex((i) => i + 1);
    } else {
      navigation.navigate('AssessmentResults');
    }
  };

  const goPrev = () => {
    if (categoryIndex > 0) {
      setCategoryIndex((i) => i - 1);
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
            Full questionnaire · Part {categoryIndex + 1} of {total}
          </Text>
          <Text style={styles.sectionTitle}>{category.title}</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>

          {category.questions.map((question, idx) => {
            const isYesNo = 'yesno' in question && question.yesno;
            const options = isYesNo ? YESNO_LABELS : SEVERITY_LABELS;
            const values = isYesNo ? YESNO_VALUES : SEVERITY_VALUES;
            const selected = local[answerKey(idx)];
            return (
              <View key={`${category.id}-${idx}`} style={styles.questionBlock}>
                <Text style={styles.questionText}>{question.text}</Text>
                {!isYesNo && (
                  <Text style={styles.scaleHint}>0 = none · 4 = severe (past 3 months)</Text>
                )}
                <View style={styles.optionsRow}>
                  {options.map((label, optionIdx) => {
                    const value = values[optionIdx];
                    const isSelected = selected === value;
                    return (
                      <Pressable
                        key={label}
                        style={[styles.option, isSelected && styles.optionSelected]}
                        onPress={() => onAnswer(idx, value)}
                      >
                        <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}

          <View style={styles.navRow}>
            <Pressable
              style={[styles.navBtn, styles.navBtnGhost, categoryIndex === 0 && styles.navBtnDisabled]}
              onPress={goPrev}
              disabled={categoryIndex === 0}
            >
              <Text style={[styles.navBtnGhostText, categoryIndex === 0 && styles.navBtnDisabledText]}>
                Previous
              </Text>
            </Pressable>
            <Pressable style={[styles.navBtn, styles.navBtnPrimary]} onPress={goNext}>
              <Text style={styles.navBtnPrimaryText}>
                {categoryIndex === total - 1 ? 'See full results' : 'Next section'}
              </Text>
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
    fontSize: 28,
    lineHeight: 34,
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
    fontSize: 16,
    lineHeight: 24,
    color: palette.cream,
    marginBottom: spacing.sm,
  },
  scaleHint: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: 'rgba(249,237,232,0.45)',
    marginBottom: spacing.sm,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  option: {
    flexGrow: 1,
    minWidth: '18%',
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
    fontSize: 13,
    color: palette.gold,
    textAlign: 'center',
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
