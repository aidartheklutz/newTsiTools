import { Routes, Route } from "react-router";
import { Analytics } from "@vercel/analytics/react";
import { HomePage } from "./pages/HomePage/HomePage";
import GpaCalc from "./pages/GpaCalc/GpaCalc";
import { FreshmenCalc } from "./pages/GpaCalc/FreshmenCalc";
import { MajorCalc } from "./pages/GpaCalc/MajorCalc";
import { ExcuseGen } from "./pages/ExcuseGen/ExcuseGen";
import { EmailGen } from "./pages/EmailGen/EmailGen";
import { WordCounter } from "./pages/WordCounter/WordCounter";
import { TeamDiv } from "./pages/TeamDiv/TeamDiv";
import AffirmationsPage from "./pages/AffirmationsPage/AffirmationsPage";
import AboutPage from "./pages/AboutPage/AboutPage";
import TermsPage from "./pages/TermsPage/TermsPage";
import { SecretCode } from "./pages/SecretCode/SecretCode";
import QrGen from "./pages/QrGen/QrGen";
import { GradeConverter } from "./pages/GradeConverter/GradeConverter";
import { TimeCalc } from "./pages/TimeCalc/TimeCalc";
import EndTimer from "./pages/EndTimer/EndTimer";
import NotFound from "./pages/NotFound/NotFound";
import { DecisionWheel } from "./pages/DecisionWheel/DecisionWheel";
import { ScrollToTop } from "./components/ScrollToTop";
import TableGenerator from "./pages/TableGenerator/TableGenerator";
import ProfilePage from "./pages/ProfilePage/ProfilePage";
import PdfConverter from "./pages/PdfConverter/PdfConverter";

// <Route path='' element={<HomePage />} />

function App() {
  return (
    <>
      <Analytics />
      <ScrollToTop />
      <Routes>
        <Route index element={<HomePage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="gpa" element={<GpaCalc />} />
        <Route path="gpa/freshmen" element={<FreshmenCalc />} />
        <Route path="gpa/:major/:year" element={<MajorCalc />} />
        <Route path="excusegen" element={<ExcuseGen />} />;
        <Route path="emailgen" element={<EmailGen />} />;
        <Route path="wordcounter" element={<WordCounter />} />
        <Route path="teamdiv" element={<TeamDiv />} />
        <Route path="converter" element={<GradeConverter />} />
        <Route path="timecalc" element={<TimeCalc />} />
        <Route path="countdown" element={<EndTimer />} />
        <Route path="wheel" element={<DecisionWheel />} />
        <Route path="tablegen" element={<TableGenerator />} />
        <Route path="pdf-converter" element={<PdfConverter />} />
        <Route path="affirmations" element={<AffirmationsPage />} />
        <Route path="qrgen" element={<QrGen />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="KINGSMAN" element={<SecretCode />} />;
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;

// <Route path="*" element={<NotFound />} />
//
