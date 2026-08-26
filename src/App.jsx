import { useState } from 'react';
import CustomCursor from './components/CustomCursor';
import ThemeToggle from './components/ThemeToggle';
import ScrollProgress from './components/ScrollProgress';
import ScrollDoodles from './components/ScrollDoodles';
import HeroSection from './components/HeroSection';
import FeaturesSection from './components/FeaturesSection';
import WhyUsSection from './components/WhyUsSection';
import DownloadSection from './components/DownloadSection';
import DrawDivider from './components/DrawDivider';
import BackToTop from './components/BackToTop';
import Footer from './components/Footer';
import EasterEggs from './components/EasterEggs';
import NightSky from './components/NightSky';
import Mascot from './components/Mascot';
import { useLenis } from './hooks/useLenis';

function App() {
  const [doodleReset, setDoodleReset] = useState(0);
  const [flowReset, setFlowReset] = useState(0);

  // Lenis — плавный скролл, идентично augen.pro
  useLenis();

  return (
    <>
      <ScrollProgress />
      <CustomCursor />
      <ThemeToggle />
      <HeroSection />
      <DrawDivider id="dd-1" replayKey={flowReset} />
      <FeaturesSection replayKey={flowReset} />
      <DrawDivider id="dd-2" flip from="#9EAC7C" to="#526E83" heart replayKey={flowReset} />
      <WhyUsSection replayKey={flowReset} />
      <DrawDivider id="dd-3" flip from="#648299" to="#D98364" replayKey={flowReset} />
      <DownloadSection replayKey={flowReset} />
      <Footer replayKey={flowReset} />
      <BackToTop
        onResetDoodles={() => setDoodleReset((v) => v + 1)}
        onResetFlow={() => setFlowReset((v) => v + 1)}
      />
      <ScrollDoodles resetSignal={doodleReset} />
      <NightSky />
      <Mascot />
      <EasterEggs />
    </>
  );
}

export default App;
