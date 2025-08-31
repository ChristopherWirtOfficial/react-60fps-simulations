import { Box, VStack, HStack, Text, Progress, Circle } from '@chakra-ui/react';
import { FC } from 'react';
import { useAtomValue } from 'jotai';
import { TimingInfoAtom } from '../atoms/TickTiming';

const TickDisplay: FC = () => {
  const timing = useAtomValue(TimingInfoAtom);

  const formatTime = (ms: number) => {
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatLargeTime = (ms: number) => {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    const seconds = Math.ceil(ms / 1000);
    return `${seconds}s`;
  };

  return (
    <Box 
      w="100%" 
      p={4} 
      bg="linear-gradient(135deg, rgba(45, 55, 72, 0.6) 0%, rgba(26, 32, 44, 0.8) 100%)"
      borderRadius="xl"
      border="1px solid"
      borderColor="gray.600"
    >
      <VStack spacing={3}>
        {/* Header with progress info */}
        <HStack justify="space-between" w="100%">
          <VStack align="start" spacing={0}>
            <Text fontSize="sm" color="gray.400" fontWeight="medium">
              GENERATION PROGRESS
            </Text>
            <Text fontSize="xs" color="gray.500">
              Every 5 seconds
            </Text>
          </VStack>
          <VStack align="end" spacing={0}>
            <Text fontSize="lg" fontWeight="bold" color="blue.300">
              {timing.tickProgressPercent}%
            </Text>
            <Text fontSize="xs" color="gray.500">
              {formatTime(timing.timeUntilNextTick)} remaining
            </Text>
          </VStack>
        </HStack>
        
        {/* Progress Bar */}
        <Progress 
          value={timing.tickProgress * 100} 
          colorScheme="blue"
          size="md" 
          borderRadius="full"
          bg="rgba(45, 55, 72, 0.8)"
          w="100%"
          sx={{
            '& > div': {
              background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
            }
          }}
        />
      </VStack>
    </Box>
  );
};

export default TickDisplay;
