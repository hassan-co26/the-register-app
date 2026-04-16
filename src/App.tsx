import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { LanguageProvider, useLanguage } from './LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SplashScreen } from './components/SplashScreen';
import { LanguageSelection } from './components/LanguageSelection';
import { HomeScreen } from './components/HomeScreen';
import { RegistrationForm } from './components/RegistrationForm';
import { TicketScreen } from './components/TicketScreen';
import { ReceptionVerification } from './components/ReceptionVerification';
import { MonitorMode } from './components/MonitorMode';
import { Marquee } from './components/Marquee';
import { PatientTicket } from './types';
import { AnimatePresence, motion } from 'motion/react';

type Screen = 'splash' | 'language' | 'home' | 'form' | 'ticket' | 'reception' | 'monitor';

function AppContent() {
  const { language } = useLanguage();
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');
  const [currentTicket, setCurrentTicket] = useState<PatientTicket | null>(null);

  const navigateTo = (screen: Screen) => setCurrentScreen(screen);

  const handleRegistrationComplete = (ticket: PatientTicket) => {
    setCurrentTicket(ticket);
    setCurrentScreen('ticket');
  };

  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden flex flex-col">
      {currentScreen !== 'splash' && <Marquee />}
      <div className="flex-1 relative">
        <AnimatePresence mode="wait">
        {currentScreen === 'splash' && (
          <SplashScreen key="splash" onComplete={() => navigateTo('language')} />
        )}

        {currentScreen === 'language' && (
          <motion.div
            key="language"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LanguageSelection onSelect={() => navigateTo('home')} />
          </motion.div>
        )}

        {currentScreen === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
          >
            <HomeScreen 
              onStart={() => navigateTo('form')} 
              onMonitor={() => navigateTo('monitor')}
              onReception={() => navigateTo('reception')}
            />
          </motion.div>
        )}

        {currentScreen === 'form' && (
          <motion.div
            key="form"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <RegistrationForm 
              onBack={() => navigateTo('home')}
              onComplete={handleRegistrationComplete}
            />
          </motion.div>
        )}

        {currentScreen === 'ticket' && currentTicket && (
          <motion.div
            key="ticket"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
          >
            <TicketScreen 
              ticket={currentTicket}
              onBack={() => navigateTo('home')}
            />
          </motion.div>
        )}

        {currentScreen === 'reception' && (
          <motion.div
            key="reception"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ReceptionVerification onBack={() => navigateTo('home')} />
          </motion.div>
        )}

        {currentScreen === 'monitor' && (
          <motion.div
            key="monitor"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full"
          >
            <MonitorMode onBack={() => navigateTo('home')} />
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <Toaster position="top-right" />
        <AppContent />
      </LanguageProvider>
    </ErrorBoundary>
  );
}
