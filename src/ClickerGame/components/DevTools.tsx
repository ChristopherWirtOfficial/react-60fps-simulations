import { 
  Box, 
  Button, 
  VStack, 
  Text, 
  useDisclosure,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverCloseButton,
  PopoverHeader,
  PopoverBody,
  useToast
} from '@chakra-ui/react';
import { FC } from 'react';
import { useSetAtom, useAtomValue } from 'jotai';
import { ParticleCountAtom } from '../atoms/SimpleAtoms';
import { clearSaveData } from '../atoms/createGameStateAtom';
import { decimal } from '../utils/BigNumber';

const DevTools: FC = () => {
  const { isOpen, onToggle, onClose } = useDisclosure();
  const toast = useToast();
  const setParticles = useSetAtom(ParticleCountAtom);
  const particleCount = useAtomValue(ParticleCountAtom); // Move hook to top level

  const clearSave = () => {
    clearSaveData();
    toast({
      title: "Save Cleared",
      description: "Reloading page...",
      status: "info",
      duration: 1000,
    });
    setTimeout(() => window.location.reload(), 1000);
  };

  const addParticles = (amount: number) => {
    setParticles(particleCount.plus(decimal(amount))); // Use the current value
    toast({
      title: "Particles Added",
      description: `+${amount.toLocaleString()} particles`,
      status: "success",
      duration: 2000,
    });
  };

  const addMassiveParticles = () => {
    setParticles(particleCount.plus(decimal("1e15"))); // 1 quadrillion
    toast({
      title: "Massive Particles Added",
      description: "+1 Quadrillion particles",
      status: "success",
      duration: 2000,
    });
  };

  return (
    <Box 
      position="fixed" 
      bottom={4} 
      right={4} 
      zIndex={1000}
    >
      <Popover isOpen={isOpen} onClose={onClose} placement="top-end">
        <PopoverTrigger>
          <Button
            onClick={onToggle}
            size="sm"
            bg="gray.800"
            color="white"
            border="1px solid"
            borderColor="gray.600"
            _hover={{ bg: "gray.700" }}
            borderRadius="full"
            fontSize="xs"
            px={3}
          >
            🛠️ Dev
          </Button>
        </PopoverTrigger>
        <PopoverContent 
          bg="gray.800" 
          borderColor="gray.600"
          color="white"
          w="250px"
        >
          <PopoverArrow bg="gray.800" />
          <PopoverCloseButton />
          <PopoverHeader fontWeight="bold" fontSize="sm">
            🛠️ Developer Tools
          </PopoverHeader>
          <PopoverBody>
            <VStack spacing={3} align="stretch">
              <Text fontSize="xs" color="gray.400">
                Testing & Development
              </Text>
              
              <Button
                size="sm"
                colorScheme="blue"
                onClick={() => addParticles(10000)}
              >
                +10K Particles
              </Button>
              
              <Button
                size="sm"
                colorScheme="green"
                onClick={() => addParticles(1000000)}
              >
                +1M Particles
              </Button>
              
              <Button
                size="sm"
                colorScheme="purple"
                onClick={addMassiveParticles}
              >
                +1 Quadrillion
              </Button>
              
              <Text fontSize="xs" color="gray.400" pt={2}>
                Danger Zone
              </Text>
              
              <Button
                size="sm"
                colorScheme="red"
                variant="outline"
                onClick={clearSave}
              >
                Clear Save & Reload
              </Button>
            </VStack>
          </PopoverBody>
        </PopoverContent>
      </Popover>
    </Box>
  );
};

export default DevTools;
