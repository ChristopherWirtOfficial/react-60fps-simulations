import { Box, VStack, HStack, Text } from '@chakra-ui/react';
import { FC } from 'react';
import { useAtomValue } from 'jotai';

import { useAutoGeneration, ParticleCountAtom } from './atoms/SimpleAtoms';
import { useTimingSystem } from './atoms/TickTiming';
import { GenerationAmountAtom } from './atoms/UpgradeStore';
import SimpleClicker from './components/SimpleClicker';
import TickDisplay from './components/TickDisplay';
import UpgradeShop from './components/UpgradeShop';
import SaveIndicator from './components/SaveIndicator';
import { ErrorBoundary } from './components/ErrorBoundary';
import DevTools from './components/DevTools';
import ProgressionTuner from './components/ProgressionTuner';
import { formatNumber } from './utils/formatNumber';

const ClickerGame: FC = () => {
  // Initialize systems
  useTimingSystem();
  useAutoGeneration();

  // Get dynamic data for outer pane
  const particleCount = useAtomValue(ParticleCountAtom);
  const generationAmount = useAtomValue(GenerationAmountAtom);
  const particlesPerSecond = generationAmount / 5; // Every 5 seconds

  return (
    <Box w="100%" h="100vh" bg="gray.900" color="white" p={6}>
      <ErrorBoundary>
        <VStack spacing={4} h="100%" maxW="1000px" mx="auto">
          {/* Header Section - Resource Dashboard */}
          <Box 
            w="100%" 
            p={6} 
            bg="linear-gradient(135deg, rgba(45, 55, 72, 0.8) 0%, rgba(26, 32, 44, 0.9) 100%)"
            borderRadius="xl"
            border="1px solid"
            borderColor="gray.600"
          >
            <HStack justify="space-between" align="center">
              <VStack align="start" spacing={1}>
                <Text fontSize="sm" color="gray.400" fontWeight="medium">
                  PARTICLES
                </Text>
                <Text fontSize="3xl" fontWeight="bold" color="blue.300">
                  {formatNumber(particleCount)}
                </Text>
                <HStack spacing={4} fontSize="sm">
                  <Text color="green.400">+{particlesPerSecond.toFixed(1)}/s</Text>
                  <Text color="gray.500">•</Text>
                  <Text color="purple.400">+{generationAmount} per tick</Text>
                </HStack>
              </VStack>
              
              <VStack align="end" spacing={1}>
                <SaveIndicator />
                <Text fontSize="xs" color="gray.500">
                  Auto-generating...
                </Text>
              </VStack>
            </HStack>
          </Box>

          {/* Tick Progress Section */}
          <TickDisplay />

          {/* Action Section */}
          <HStack spacing={6} w="100%" align="start">
            <Box flex={1}>
              <UpgradeShop />
            </Box>
            <Box minW="300px">
              <SimpleClicker />
            </Box>
          </HStack>
        </VStack>
      </ErrorBoundary>
      
      {/* Dev Tools - Outside ErrorBoundary */}
      <DevTools />
      <ProgressionTuner />
    </Box>
  );
};

export default ClickerGame;

