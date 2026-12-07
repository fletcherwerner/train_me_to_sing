import { Route, Routes } from 'react-router-dom';
import { Today } from '../ui/screens/Today';
import { Lessons } from '../ui/screens/Lessons';
import { NotFound } from '../ui/screens/NotFound';
import { RangeSetup } from '../ui/screens/RangeSetup';
import { Settings } from '../ui/screens/Settings';
import { Calibrate } from '../ui/screens/Calibrate';
import { Practice } from '../ui/screens/Practice';
import { Progress } from '../ui/screens/Progress';
import { Lesson } from '../ui/screens/Lesson';
import { ImportMidi } from '../ui/screens/ImportMidi';
import { Competition } from '../ui/screens/fun/Competition';
import { PianoDev } from '../ui/screens/dev/PianoDev';
import { MicCheck } from '../ui/screens/MicCheck';
import { TunerDev } from '../ui/screens/dev/TunerDev';
import { ExerciseDev } from '../ui/screens/dev/ExerciseDev';
import { AttemptDev } from '../ui/screens/dev/AttemptDev';
import { UiDev } from '../ui/screens/dev/UiDev';
import { TabLayout } from './Shell';

/**
 * Four tab screens share the tab bar. Every other screen is focused: no tab bar, one ScreenHeader.
 * Anything else is a friendly "Not found" (inside the tab layout, so there is a way out).
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<TabLayout />}>
        <Route path="/" element={<Today />} />
        <Route path="/lessons" element={<Lessons />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/range" element={<RangeSetup />} />
      <Route path="/settings/calibrate" element={<Calibrate />} />
      <Route path="/lesson/:lessonId" element={<Lesson />} />
      <Route path="/practice" element={<Practice />} />
      <Route path="/mic-check" element={<MicCheck />} />
      <Route path="/fun/competition" element={<Competition />} />
      <Route path="/import" element={<ImportMidi />} />
      <Route path="/dev/piano" element={<PianoDev />} />
      <Route path="/dev/tuner" element={<TunerDev />} />
      <Route path="/dev/exercise" element={<ExerciseDev />} />
      <Route path="/dev/attempt" element={<AttemptDev />} />
      <Route path="/dev/ui" element={<UiDev />} />
    </Routes>
  );
}
