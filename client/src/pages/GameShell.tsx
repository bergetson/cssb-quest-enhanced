import { lazy, Suspense, useEffect } from 'react';
import { useGame } from '../contexts/GameContext';
import TitleScreen from './screens/TitleScreen';
import HubScreen from './screens/HubScreen';
import LevelUpCelebration from '../components/LevelUpCelebration';
const RegisterScreen = lazy(() => import('./screens/RegisterScreen'));
const AvatarScreen = lazy(() => import('./screens/AvatarScreen'));
const MissionScreen = lazy(() => import('./screens/MissionScreen'));
const ResultScreen = lazy(() => import('./screens/ResultScreen'));
const StoreScreen = lazy(() => import('./screens/StoreScreen'));
const NotebookScreen = lazy(() => import('./screens/NotebookScreen'));
const CertificateScreen = lazy(() => import('./screens/CertificateScreen'));
const SecretScreen = lazy(() => import('./screens/SecretScreen'));
const RolesScreen = lazy(() => import('./screens/RolesScreen'));
const RefScreen = lazy(() => import('./screens/RefScreen'));
const CalcScreen = lazy(() => import('./screens/CalcScreen'));
const DailyScreen = lazy(() => import('./screens/DailyScreen'));
const MinigameScreen = lazy(() => import('./screens/MinigameScreen'));
const LeaderboardScreen = lazy(() => import('./screens/LeaderboardScreenCodex'));
const PptBossScreen = lazy(() => import('./screens/PptBossScreen'));
const DorvalCallScreen = lazy(() => import('./screens/DorvalCallScreen'));
const AchievementsScreen = lazy(() => import('./screens/AchievementsScreen'));
const expansion = () => import('./screens/ExpansionScreens');
const ConvoyPlannerScreen = lazy(() => expansion().then(m => ({ default: m.ConvoyPlannerScreen })));
const DscaMissionsScreen = lazy(() => expansion().then(m => ({ default: m.DscaMissionsScreen })));
const NewSoldierScreen = lazy(() => expansion().then(m => ({ default: m.NewSoldierScreen })));
const OpforRecognitionScreen = lazy(() => expansion().then(m => ({ default: m.OpforRecognitionScreen })));
const WarriorTaskArcadeScreen = lazy(() => expansion().then(m => ({ default: m.WarriorTaskArcadeScreen })));

export default function GameShell() {
  const { state } = useGame();

  // Each screen starts at the top instead of inheriting the previous scroll offset.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [state.screen, state.missionIndex, state.stepIndex]);

  const screens: Record<string, React.ReactNode> = {
    title: <TitleScreen />,
    register: <RegisterScreen />,
    avatar: <AvatarScreen />,
    hub: <HubScreen />,
    mission: <MissionScreen />,
    result: <ResultScreen />,
    store: <StoreScreen />,
    notebook: <NotebookScreen />,
    certificate: <CertificateScreen />,
    secret: <SecretScreen />,
    roles: <RolesScreen />,
    ref: <RefScreen />,
    calc: <CalcScreen />,
    daily: <DailyScreen />,
    minigame: <MinigameScreen />,
    leaderboard: <LeaderboardScreen />,
    ppt_boss: <PptBossScreen />,
    dorval_call: <DorvalCallScreen />,
    achievements: <AchievementsScreen />,
    warrior: <WarriorTaskArcadeScreen />,
    opfor: <OpforRecognitionScreen />,
    dsca: <DscaMissionsScreen />,
    convoy: <ConvoyPlannerScreen />,
    new_soldier: <NewSoldierScreen />,
    inventory: <StoreScreen />, // inventory tab within store
    settings: <HubScreen />,
  };

  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<ScreenLoading />}>
        {screens[state.screen] || <TitleScreen />}
      </Suspense>
      <LevelUpCelebration />
    </div>
  );
}

function ScreenLoading() {
  return (
    <div className="min-h-screen grid place-items-center" role="status" aria-live="polite">
      <div className="text-xs mono tracking-[0.3em] text-cyan-400/70 animate-pulse">LOADING…</div>
    </div>
  );
}
