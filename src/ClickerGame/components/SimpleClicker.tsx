import { Box, VStack, Text, Button, keyframes } from '@chakra-ui/react';
import { FC, useState, useRef } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { ParticleCountAtom, ClickParticleAtom } from '../atoms/SimpleAtoms';
import { ClickPowerAtom, GenerationAmountAtom } from '../atoms/UpgradeStore';
import { formatNumber } from '../utils/formatNumber';

const floatUpAnimation = keyframes`
  0% {
    opacity: 1;
    transform: translateY(0px) scale(1);
  }
  50% {
    opacity: 0.8;
    transform: translateY(-20px) scale(1.1);
  }
  100% {
    opacity: 0;
    transform: translateY(-60px) scale(0.8);
  }
`;

interface FloatingNumber {
  id: number;
  value: number;
  x: number;
  y: number;
}

const SimpleClicker: FC = () => {
  const particleCount = useAtomValue(ParticleCountAtom);
  const clickPower = useAtomValue(ClickPowerAtom);
  const generationAmount = useAtomValue(GenerationAmountAtom);
  const clickParticle = useSetAtom(ClickParticleAtom);
  
  const [floatingNumbers, setFloatingNumbers] = useState<FloatingNumber[]>([]);
  const nextIdRef = useRef(0);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    clickParticle();
    
    // Get button bounds for positioning
    const buttonRect = buttonRef.current?.getBoundingClientRect();
    if (!buttonRect) return;
    
    // Calculate click position relative to button
    const relativeX = event.clientX - buttonRect.left;
    const relativeY = event.clientY - buttonRect.top;
    
    // Add some randomness to the starting position
    const randomX = relativeX + (Math.random() - 0.5) * 40;
    const randomY = relativeY + (Math.random() - 0.5) * 20;
    
    // Create new floating number
    const newFloatingNumber: FloatingNumber = {
      id: nextIdRef.current++,
      value: clickPower,
      x: randomX,
      y: randomY,
    };
    
    setFloatingNumbers(prev => [...prev, newFloatingNumber]);
    
    // Remove the floating number after animation completes
    setTimeout(() => {
      setFloatingNumbers(prev => prev.filter(fn => fn.id !== newFloatingNumber.id));
    }, 1000);
  };

  return (
    <Box 
      p={8} 
      bg="linear-gradient(135deg, rgba(45, 55, 72, 0.6) 0%, rgba(26, 32, 44, 0.8) 100%)"
      borderRadius="xl"
      border="1px solid"
      borderColor="gray.600"
      w="100%"
      position="relative"
      overflow="hidden"
    >
      <VStack spacing={6} align="center">
        <VStack spacing={2} align="center">
          <Text fontSize="lg" fontWeight="bold" color="blue.300">
            +{clickPower}
          </Text>
          <Text fontSize="sm" color="gray.400">
            particles per click
          </Text>
        </VStack>
        
        <Button
          ref={buttonRef}
          size="lg"
          bg="linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)"
          color="white"
          border="2px solid"
          borderColor="blue.400"
          onClick={handleClick}
          _hover={{ 
            transform: 'translateY(-2px) scale(1.05)',
            boxShadow: "0 15px 35px rgba(59, 130, 246, 0.4)",
            bg: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)"
          }}
          _active={{ transform: 'translateY(0) scale(1.02)' }}
          transition="all 0.2s"
          borderRadius="xl"
          fontWeight="bold"
          fontSize="lg"
          px={8}
          py={6}
          w="100%"
          h="auto"
          leftIcon={<Text fontSize="2xl">⚛️</Text>}
        >
          Generate
        </Button>
        
        <Text fontSize="xs" color="gray.500" textAlign="center">
          Click to instantly generate particles
        </Text>
      </VStack>
      
      {/* Floating Numbers */}
      {floatingNumbers.map((floatingNumber) => (
        <Text
          key={floatingNumber.id}
          position="absolute"
          left={`${floatingNumber.x}px`}
          top={`${floatingNumber.y}px`}
          fontSize="lg"
          fontWeight="bold"
          color="yellow.300"
          textShadow="0 0 8px rgba(255, 255, 0, 0.6)"
          animation={`${floatUpAnimation} 1s ease-out forwards`}
          pointerEvents="none"
          zIndex={10}
        >
          +{formatNumber(floatingNumber.value)}
        </Text>
      ))}
    </Box>
  );
};

export default SimpleClicker;
