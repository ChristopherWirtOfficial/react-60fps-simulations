import { Box, VStack, HStack, Text, Button, Badge } from '@chakra-ui/react';
import { FC } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { ParticleCountAtom } from '../atoms/SimpleAtoms';
import {
  ClickPowerLevelAtom,
  GenerationLevelAtom,
  ClickPowerAtom,
  GenerationAmountAtom,
  ClickPowerCostAtom,
  GenerationCostAtom,
  BuyClickPowerAtom,
  BuyGenerationAtom,
  CanAffordClickPowerAtom,
  CanAffordGenerationAtom,
  MaxAffordableClickPowerAtom,
  MaxAffordableGenerationAtom,
  MaxClickPowerCostAtom,
  MaxGenerationCostAtom,
  BuyMaxClickPowerAtom,
  BuyMaxGenerationAtom,
} from '../atoms/UpgradeStore';
import { formatNumber } from '../utils/formatNumber';
import { Decimal } from '../utils/BigNumber';

interface UpgradeButtonProps {
  title: string;
  description: string;
  currentLevel: number;
  currentValue: number;
  cost: number | Decimal;
  canAfford: boolean;
  onBuy: () => void;
  maxAffordable: number;
  maxCost: number | Decimal;
  onBuyMax: () => void;
}

const SystemCard: FC<UpgradeButtonProps> = ({
  title,
  description,
  currentLevel,
  currentValue,
  cost,
  canAfford,
  onBuy,
  maxAffordable,
  maxCost,
  onBuyMax,
}) => {
  const isGenerator = title === "Generation";
  const increase = isGenerator ? 3 : 1;
  const particleCount = useAtomValue(ParticleCountAtom);
  
  return (
    <Box 
      p={4} 
      bg="rgba(45, 55, 72, 0.5)"
      borderRadius="lg"
      border="1px solid"
      borderColor="gray.600"
    >
      <VStack spacing={3} align="stretch">
        {/* What this system does */}
        <HStack justify="space-between" align="center">
          <VStack align="start" spacing={0}>
            <Text fontSize="lg" fontWeight="bold" color="white">
              {isGenerator ? "Auto Generation" : "Manual Clicking"}
            </Text>
            <Text fontSize="sm" color="gray.400">
              {isGenerator ? "Runs every 5 seconds" : "Click the button"}
            </Text>
          </VStack>
          <VStack align="end" spacing={0}>
            <Text fontSize="xl" fontWeight="bold" color={isGenerator ? "green.300" : "blue.300"}>
              +{formatNumber(currentValue)}
            </Text>
            <Text fontSize="xs" color="gray.400">
              particles
            </Text>
          </VStack>
        </HStack>

        {/* Current level info */}
        <HStack justify="space-between" align="center" py={2}>
          <Text fontSize="sm" color="gray.300">
            Level {currentLevel}
          </Text>
          <Text fontSize="sm" color="gray.300">
            Next: +{formatNumber(currentValue + increase)} particles
          </Text>
        </HStack>

        {/* Upgrade actions */}
        <HStack spacing={3}>
          <Button
            size="lg"
            colorScheme={isGenerator ? "green" : "blue"}
            onClick={onBuy}
            disabled={!canAfford}
            flex={1}
            h="auto"
            py={3}
            variant={canAfford ? "solid" : "outline"}
          >
            <VStack spacing={1}>
              <Text fontSize="sm" fontWeight="bold">
                Upgrade
              </Text>
              <Text fontSize="xs" opacity={canAfford ? 1 : 0.7}>
                <Text as="span" color={canAfford ? "green.200" : "inherit"} fontWeight={canAfford ? "bold" : "normal"}>
                  {formatNumber(particleCount)}
                </Text>
                <Text as="span" mx={1}>/</Text>
                <Text as="span">
                  {formatNumber(cost)}
                </Text>
              </Text>
            </VStack>
          </Button>
          
          <Button
            size="lg"
            colorScheme="purple"
            onClick={onBuyMax}
            disabled={maxAffordable === 0}
            flex={1}
            h="auto"
            py={3}
            variant={maxAffordable > 0 ? "solid" : "outline"}
          >
            <VStack spacing={1}>
              <Text fontSize="sm" fontWeight="bold">
                {maxAffordable > 1 ? `Max (${maxAffordable})` : 'Max'}
              </Text>
              <Text fontSize="xs" opacity={maxAffordable > 0 ? 1 : 0.7}>
                <Text as="span" color={maxAffordable > 0 ? "green.200" : "inherit"} fontWeight={maxAffordable > 0 ? "bold" : "normal"}>
                  {formatNumber(particleCount)}
                </Text>
                <Text as="span" mx={1}>/</Text>
                <Text as="span">
                  {maxAffordable > 1 ? formatNumber(maxCost) : formatNumber(cost)}
                </Text>
              </Text>
            </VStack>
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
};

const UpgradeShop: FC = () => {
  const clickPowerLevel = useAtomValue(ClickPowerLevelAtom);
  const generationLevel = useAtomValue(GenerationLevelAtom);
  const clickPower = useAtomValue(ClickPowerAtom);
  const generationAmount = useAtomValue(GenerationAmountAtom);
  const clickPowerCost = useAtomValue(ClickPowerCostAtom);
  const generationCost = useAtomValue(GenerationCostAtom);
  const canAffordClickPower = useAtomValue(CanAffordClickPowerAtom);
  const canAffordGeneration = useAtomValue(CanAffordGenerationAtom);
  
  const maxAffordableClickPower = useAtomValue(MaxAffordableClickPowerAtom);
  const maxAffordableGeneration = useAtomValue(MaxAffordableGenerationAtom);
  const maxClickPowerCost = useAtomValue(MaxClickPowerCostAtom);
  const maxGenerationCost = useAtomValue(MaxGenerationCostAtom);
  
  const buyClickPower = useSetAtom(BuyClickPowerAtom);
  const buyGeneration = useSetAtom(BuyGenerationAtom);
  const buyMaxClickPower = useSetAtom(BuyMaxClickPowerAtom);
  const buyMaxGeneration = useSetAtom(BuyMaxGenerationAtom);

  return (
    <VStack spacing={6} align="stretch" w="100%">
      <SystemCard
        title="Click Power"
        description="Manual particle generation"
        currentLevel={clickPowerLevel}
        currentValue={clickPower}
        cost={clickPowerCost}
        canAfford={canAffordClickPower}
        onBuy={buyClickPower}
        maxAffordable={maxAffordableClickPower}
        maxCost={maxClickPowerCost}
        onBuyMax={buyMaxClickPower}
      />

      <SystemCard
        title="Generation"
        description="Automatic particle generation"
        currentLevel={generationLevel}
        currentValue={generationAmount}
        cost={generationCost}
        canAfford={canAffordGeneration}
        onBuy={buyGeneration}
        maxAffordable={maxAffordableGeneration}
        maxCost={maxGenerationCost}
        onBuyMax={buyMaxGeneration}
      />
    </VStack>
  );
};

export default UpgradeShop;
