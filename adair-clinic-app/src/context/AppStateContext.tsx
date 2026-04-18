import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { OrganKey } from '../data/organInfo';
import { ORGAN_INFO } from '../data/organInfo';
import { parseSimulatedDemoRole } from '../config/simulatedDemo';
import { apiRequest } from '../lib/apiClient';
import { loadSession } from '../lib/secureSessionStore';
import { calculateScores, type ScoreResult } from '../lib/scoring';

export type MockPatient = {
  id: number;
  name: string;
  age: number;
  date: string;
  score: number;
  systems: string[];
  primaryConcern: string;
  status: string;
  urgent: boolean;
  lastVisit?: string;
  nextAppointment?: string;
  allergies?: string;
  medications?: string;
  carePlan?: string;
  chartNotes?: string;
  labsPending?: string;
};

type AccountForm = { name: string; email: string };

type AppStateContextValue = {
  screenerResponses: Record<string, number>;
  setScreenerResponses: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  fullResponses: Record<string, number>;
  setFullResponses: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  patientName: string;
  setPatientName: (name: string) => void;
  accountForm: AccountForm;
  setAccountForm: React.Dispatch<React.SetStateAction<AccountForm>>;
  activePortalTab: string;
  setActivePortalTab: (tab: string) => void;
  selectedPatient: MockPatient | null;
  setSelectedPatient: (patient: MockPatient | null) => void;
  scores: ScoreResult;
  isHydrated: boolean;
  syncLatestAssessment: () => Promise<void>;
  resetAssessmentFlow: () => void;
};

const STORAGE_KEY = 'adair.appState.v1';

type PersistedAppState = {
  screenerResponses: Record<string, number>;
  fullResponses: Record<string, number>;
  patientName: string;
  accountForm: AccountForm;
  activePortalTab: string;
};

const emptySystemScores = (): Record<OrganKey, number> => {
  const o = {} as Record<OrganKey, number>;
  (Object.keys(ORGAN_INFO) as OrganKey[]).forEach((k) => {
    o[k] = 0;
  });
  return o;
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [screenerResponses, setScreenerResponses] = useState<Record<string, number>>({});
  const [fullResponses, setFullResponses] = useState<Record<string, number>>({});
  const [patientName, setPatientName] = useState('');
  const [accountForm, setAccountForm] = useState<AccountForm>({ name: '', email: '' });
  const [activePortalTab, setActivePortalTab] = useState('dashboard');
  const [selectedPatient, setSelectedPatient] = useState<MockPatient | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const hasHydratedRef = useRef(false);

  const scores = useMemo(() => {
    if (Object.keys(fullResponses).length > 0) {
      return calculateScores(fullResponses);
    }
    if (Object.keys(screenerResponses).length > 0) {
      return calculateScores(screenerResponses);
    }
    return {
      systemScores: emptySystemScores(),
      affectedSystems: [] as OrganKey[],
      totalSymptoms: 0,
      imbalanceScore: 0,
      answeredCount: 0,
      expectedCount: 0,
      questionnaireComplete: false,
    };
  }, [fullResponses, screenerResponses]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((rawValue) => {
        if (!rawValue) return;
        const parsedState = JSON.parse(rawValue) as PersistedAppState;
        setScreenerResponses(parsedState.screenerResponses ?? {});
        setFullResponses(parsedState.fullResponses ?? {});
        setPatientName(parsedState.patientName ?? '');
        setAccountForm(parsedState.accountForm ?? { name: '', email: '' });
        setActivePortalTab(parsedState.activePortalTab ?? 'dashboard');
      })
      .finally(() => {
        hasHydratedRef.current = true;
        setIsHydrated(true);
      });
  }, []);

  useEffect(() => {
    if (!hasHydratedRef.current) return;
    const stateToPersist: PersistedAppState = {
      screenerResponses,
      fullResponses,
      patientName,
      accountForm,
      activePortalTab,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stateToPersist)).catch(() => undefined);
  }, [accountForm, activePortalTab, fullResponses, patientName, screenerResponses]);

  const syncLatestAssessment = useCallback(async () => {
    const session = await loadSession();
    const allowDemoSync = parseSimulatedDemoRole() && !session?.accessToken;
    if (!session?.accessToken && !allowDemoSync) return;

    const hasFullQuestionnaireData = Object.keys(fullResponses).length > 0;
    const hasScreenerData = Object.keys(screenerResponses).length > 0;
    if (!hasFullQuestionnaireData && !hasScreenerData) return;

    const activeResponses = hasFullQuestionnaireData ? fullResponses : screenerResponses;
    const calculatedScores = calculateScores(activeResponses);

    await apiRequest('/api/questionnaire/submissions', {
      method: 'POST',
      auth: true,
      body: {
        questionnaire: hasFullQuestionnaireData ? 'FULL' : 'SCREENER',
        responses: activeResponses,
        imbalanceScore: calculatedScores.imbalanceScore,
        affectedSystems: calculatedScores.affectedSystems,
        completed: calculatedScores.questionnaireComplete,
      },
    });
  }, [fullResponses, screenerResponses]);

  const resetAssessmentFlow = useCallback(() => {
    setScreenerResponses({});
    setFullResponses({});
    setPatientName('');
    setAccountForm({ name: '', email: '' });
  }, []);

  const value = useMemo(
    () => ({
      screenerResponses,
      setScreenerResponses,
      fullResponses,
      setFullResponses,
      patientName,
      setPatientName,
      accountForm,
      setAccountForm,
      activePortalTab,
      setActivePortalTab,
      selectedPatient,
      setSelectedPatient,
      scores,
      isHydrated,
      syncLatestAssessment,
      resetAssessmentFlow,
    }),
    [
      screenerResponses,
      fullResponses,
      patientName,
      accountForm,
      activePortalTab,
      selectedPatient,
      scores,
      isHydrated,
      syncLatestAssessment,
      resetAssessmentFlow,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
