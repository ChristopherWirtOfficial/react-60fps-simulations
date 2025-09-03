import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  Select,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Divider,
  Button,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure
} from '@chakra-ui/react';
import { useAtomValue, useSetAtom } from 'jotai';
import {
  // Core gameplay
  ClicksPerSecondAtom,
  TickIntervalSecondsAtom,
  
  // Click power benefits
  ClickPowerBaseAtom,
  ClickPowerMultiplierAtom,
  
  // Auto power benefits
  AutoPowerBaseAtom,
  AutoPhase1EndLevelAtom,
  AutoPhase1MultiplierAtom,
  AutoPhase2EndLevelAtom,
  AutoPhase2MultiplierAtom,
  AutoPhase3MultiplierAtom,
  
  // Click costs
  ClickCostModeAtom,
  ClickTargetTimesAtom,
  ClickCostBaseAtom,
  ClickCostMultiplierAtom,
  
  // Auto costs
  AutoCostModeAtom,
  AutoTargetTimesAtom,
  AutoCostMultiplierAtom,
  AutoCostBaseAtom,
  AutoCostExponentialMultiplierAtom,
  
  // Fallbacks
  ClickFallbackBaseAtom,
  ClickFallbackMultiplierAtom,
  AutoFallbackBaseAtom,
  AutoFallbackMultiplierAtom,
  
  // Helper functions
  calculateClickPower,
  calculateAutoPower,
  calculateIncomeRate,
  calculateClickCost,
  calculateAutoCost
} from '../atoms/ProgressionParameters';
import { ClickPowerLevelAtom, GenerationLevelAtom } from '../atoms/UpgradeStore';

interface NumberControlProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
}

const NumberControl: React.FC<NumberControlProps> = ({ 
  label, 
  value, 
  onChange, 
  min = 0, 
  max = 100, 
  step = 0.1,
  precision = 1 
}) => {
  return (
    <VStack spacing={2} align="stretch">
      <Text fontSize="sm" fontWeight="medium">{label}</Text>
      <HStack spacing={4}>
        <NumberInput
          value={value}
          onChange={(_, num) => !isNaN(num) && onChange(num)}
          min={min}
          max={max}
          step={step}
          precision={precision}
          size="sm"
          maxW="100px"
        >
          <NumberInputField />
          <NumberInputStepper>
            <NumberIncrementStepper />
            <NumberDecrementStepper />
          </NumberInputStepper>
        </NumberInput>
        <Slider
          value={value}
          onChange={onChange}
          min={min}
          max={max}
          step={step}
          flex={1}
          colorScheme="blue"
        >
          <SliderTrack>
            <SliderFilledTrack />
          </SliderTrack>
          <SliderThumb />
        </Slider>
      </HStack>
    </VStack>
  );
};

const ProgressionPreview: React.FC = () => {
  const clickLevel = useAtomValue(ClickPowerLevelAtom);
  const autoLevel = useAtomValue(GenerationLevelAtom);
  
  // Get all current parameters
  const clicksPerSecond = useAtomValue(ClicksPerSecondAtom);
  const tickInterval = useAtomValue(TickIntervalSecondsAtom);
  
  // Benefit parameters
  const clickBase = useAtomValue(ClickPowerBaseAtom);
  const clickMult = useAtomValue(ClickPowerMultiplierAtom);
  const autoBase = useAtomValue(AutoPowerBaseAtom);
  const phase1End = useAtomValue(AutoPhase1EndLevelAtom);
  const phase1Mult = useAtomValue(AutoPhase1MultiplierAtom);
  const phase2End = useAtomValue(AutoPhase2EndLevelAtom);
  const phase2Mult = useAtomValue(AutoPhase2MultiplierAtom);
  const phase3Mult = useAtomValue(AutoPhase3MultiplierAtom);
  
  // Cost parameters
  const clickCostMode = useAtomValue(ClickCostModeAtom);
  const clickTargetTimes = useAtomValue(ClickTargetTimesAtom);
  const clickCostBase = useAtomValue(ClickCostBaseAtom);
  const clickCostMult = useAtomValue(ClickCostMultiplierAtom);
  
  const autoCostMode = useAtomValue(AutoCostModeAtom);
  const autoTargetTimes = useAtomValue(AutoTargetTimesAtom);
  const autoCostMult = useAtomValue(AutoCostMultiplierAtom);
  const autoCostBase = useAtomValue(AutoCostBaseAtom);
  const autoCostExpMult = useAtomValue(AutoCostExponentialMultiplierAtom);
  
  const clickFallbackBase = useAtomValue(ClickFallbackBaseAtom);
  const clickFallbackMult = useAtomValue(ClickFallbackMultiplierAtom);
  const autoFallbackBase = useAtomValue(AutoFallbackBaseAtom);
  const autoFallbackMult = useAtomValue(AutoFallbackMultiplierAtom);
  
  // Calculate preview for next 10 levels
  const previewData = [];
  for (let i = 0; i < 10; i++) {
    const level = Math.max(clickLevel, autoLevel) + i;
    
    const clickPower = calculateClickPower(level, clickBase, clickMult);
    const autoPower = calculateAutoPower(level, autoBase, phase1End, phase1Mult, phase2End, phase2Mult, phase3Mult);
    
    const income = calculateIncomeRate(
      level, level, clicksPerSecond, tickInterval,
      clickBase, clickMult, autoBase, phase1End, phase1Mult, phase2End, phase2Mult, phase3Mult
    );
    
    const clickCost = calculateClickCost(
      level, clickCostMode, clickTargetTimes, income,
      clickCostBase, clickCostMult, clickFallbackBase, clickFallbackMult
    );
    
    const autoCost = calculateAutoCost(
      level, autoCostMode, autoTargetTimes, autoCostMult, income,
      autoCostBase, autoCostExpMult, autoFallbackBase, autoFallbackMult
    );
    
    const clickTimeToAfford = clickCost / income;
    const autoTimeToAfford = autoCost / income;
    
    previewData.push({
      level,
      clickPower,
      autoPower,
      income: income.toFixed(1),
      clickCost,
      autoCost,
      clickTime: clickTimeToAfford.toFixed(1),
      autoTime: autoTimeToAfford.toFixed(1)
    });
  }
  
  return (
    <Box>
      <Text fontSize="md" fontWeight="bold" mb={3}>Progression Preview</Text>
      <Box overflowX="auto">
        <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--chakra-colors-gray-700)' }}>
              <th style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>Lvl</th>
              <th style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>Click Pow</th>
              <th style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>Auto Pow</th>
              <th style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>Income/s</th>
              <th style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>Click Cost</th>
              <th style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>Auto Cost</th>
              <th style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>Click Time</th>
              <th style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>Auto Time</th>
            </tr>
          </thead>
          <tbody>
            {previewData.map((row) => (
              <tr key={row.level}>
                <td style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>{row.level}</td>
                <td style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>{row.clickPower}</td>
                <td style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>{row.autoPower}</td>
                <td style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>{row.income}</td>
                <td style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>{row.clickCost}</td>
                <td style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>{row.autoCost}</td>
                <td style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>{row.clickTime}s</td>
                <td style={{ padding: '4px', border: '1px solid var(--chakra-colors-gray-600)' }}>{row.autoTime}s</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Box>
    </Box>
  );
};

const ProgressionTuner: React.FC = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  
  // Core gameplay setters
  const setClicksPerSecond = useSetAtom(ClicksPerSecondAtom);
  const setTickInterval = useSetAtom(TickIntervalSecondsAtom);
  
  // Benefit setters
  const setClickBase = useSetAtom(ClickPowerBaseAtom);
  const setClickMult = useSetAtom(ClickPowerMultiplierAtom);
  const setAutoBase = useSetAtom(AutoPowerBaseAtom);
  const setPhase1End = useSetAtom(AutoPhase1EndLevelAtom);
  const setPhase1Mult = useSetAtom(AutoPhase1MultiplierAtom);
  const setPhase2End = useSetAtom(AutoPhase2EndLevelAtom);
  const setPhase2Mult = useSetAtom(AutoPhase2MultiplierAtom);
  const setPhase3Mult = useSetAtom(AutoPhase3MultiplierAtom);
  
  // Cost setters
  const setClickCostMode = useSetAtom(ClickCostModeAtom);
  const setClickCostBase = useSetAtom(ClickCostBaseAtom);
  const setClickCostMult = useSetAtom(ClickCostMultiplierAtom);
  const setAutoCostMode = useSetAtom(AutoCostModeAtom);
  const setAutoCostMult = useSetAtom(AutoCostMultiplierAtom);
  const setAutoCostBase = useSetAtom(AutoCostBaseAtom);
  const setAutoCostExpMult = useSetAtom(AutoCostExponentialMultiplierAtom);
  
  // Current values
  const clicksPerSecond = useAtomValue(ClicksPerSecondAtom);
  const tickInterval = useAtomValue(TickIntervalSecondsAtom);
  const clickBase = useAtomValue(ClickPowerBaseAtom);
  const clickMult = useAtomValue(ClickPowerMultiplierAtom);
  const autoBase = useAtomValue(AutoPowerBaseAtom);
  const phase1End = useAtomValue(AutoPhase1EndLevelAtom);
  const phase1Mult = useAtomValue(AutoPhase1MultiplierAtom);
  const phase2End = useAtomValue(AutoPhase2EndLevelAtom);
  const phase2Mult = useAtomValue(AutoPhase2MultiplierAtom);
  const phase3Mult = useAtomValue(AutoPhase3MultiplierAtom);
  const clickCostMode = useAtomValue(ClickCostModeAtom);
  const clickCostBase = useAtomValue(ClickCostBaseAtom);
  const clickCostMult = useAtomValue(ClickCostMultiplierAtom);
  const autoCostMode = useAtomValue(AutoCostModeAtom);
  const autoCostMult = useAtomValue(AutoCostMultiplierAtom);
  const autoCostBase = useAtomValue(AutoCostBaseAtom);
  const autoCostExpMult = useAtomValue(AutoCostExponentialMultiplierAtom);

  return (
    <>
      <Button
        position="fixed"
        top={4}
        right={4}
        size="sm"
        colorScheme="purple"
        onClick={onOpen}
        zIndex={1001}
      >
        🎛️ Tune Progression
      </Button>

      <Modal isOpen={isOpen} onClose={onClose} size="6xl">
        <ModalOverlay />
        <ModalContent bg="gray.800" color="white" maxH="90vh" overflowY="auto">
          <ModalHeader>🎛️ Progression Parameter Tuner</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <VStack spacing={6} align="stretch">
              
              <ProgressionPreview />
              
              <Divider />
              
              <Accordion allowMultiple defaultIndex={[0]}>
                
                <AccordionItem>
                  <AccordionButton>
                    <Box flex="1" textAlign="left" fontWeight="bold">
                      🎮 Core Gameplay Parameters
                    </Box>
                    <AccordionIcon />
                  </AccordionButton>
                  <AccordionPanel>
                    <VStack spacing={4} align="stretch">
                      <NumberControl
                        label="Clicks Per Second (Assumption)"
                        value={clicksPerSecond}
                        onChange={setClicksPerSecond}
                        min={0.5}
                        max={10}
                        step={0.1}
                      />
                      <NumberControl
                        label="Tick Interval (Seconds)"
                        value={tickInterval}
                        onChange={setTickInterval}
                        min={0.5}
                        max={10}
                        step={0.1}
                      />
                    </VStack>
                  </AccordionPanel>
                </AccordionItem>

                <AccordionItem>
                  <AccordionButton>
                    <Box flex="1" textAlign="left" fontWeight="bold">
                      👆 Click Power Benefits
                    </Box>
                    <AccordionIcon />
                  </AccordionButton>
                  <AccordionPanel>
                    <VStack spacing={4} align="stretch">
                      <NumberControl
                        label="Base Click Power"
                        value={clickBase}
                        onChange={setClickBase}
                        min={0.1}
                        max={10}
                        step={0.1}
                      />
                      <NumberControl
                        label="Click Power Multiplier Per Level"
                        value={clickMult}
                        onChange={setClickMult}
                        min={1.1}
                        max={5}
                        step={0.1}
                      />
                    </VStack>
                  </AccordionPanel>
                </AccordionItem>

                <AccordionItem>
                  <AccordionButton>
                    <Box flex="1" textAlign="left" fontWeight="bold">
                      ⚡ Auto-Generation Benefits
                    </Box>
                    <AccordionIcon />
                  </AccordionButton>
                  <AccordionPanel>
                    <VStack spacing={4} align="stretch">
                      <NumberControl
                        label="Base Auto Power"
                        value={autoBase}
                        onChange={setAutoBase}
                        min={0.1}
                        max={5}
                        step={0.1}
                      />
                      <Text fontSize="sm" color="gray.400">Phase System (Click → Transition → Auto Dominant)</Text>
                      <HStack spacing={4}>
                        <NumberControl
                          label="Phase 1 End Level"
                          value={phase1End}
                          onChange={setPhase1End}
                          min={1}
                          max={20}
                          step={1}
                          precision={0}
                        />
                        <NumberControl
                          label="Phase 1 Multiplier"
                          value={phase1Mult}
                          onChange={setPhase1Mult}
                          min={1.1}
                          max={3}
                          step={0.1}
                        />
                      </HStack>
                      <HStack spacing={4}>
                        <NumberControl
                          label="Phase 2 End Level"
                          value={phase2End}
                          onChange={setPhase2End}
                          min={phase1End + 1}
                          max={30}
                          step={1}
                          precision={0}
                        />
                        <NumberControl
                          label="Phase 2 Multiplier"
                          value={phase2Mult}
                          onChange={setPhase2Mult}
                          min={1.1}
                          max={5}
                          step={0.1}
                        />
                      </HStack>
                      <NumberControl
                        label="Phase 3 Multiplier"
                        value={phase3Mult}
                        onChange={setPhase3Mult}
                        min={1.1}
                        max={5}
                        step={0.1}
                      />
                    </VStack>
                  </AccordionPanel>
                </AccordionItem>

                <AccordionItem>
                  <AccordionButton>
                    <Box flex="1" textAlign="left" fontWeight="bold">
                      💰 Click Power Costs
                    </Box>
                    <AccordionIcon />
                  </AccordionButton>
                  <AccordionPanel>
                    <VStack spacing={4} align="stretch">
                      <Select
                        value={clickCostMode}
                        onChange={(e) => setClickCostMode(e.target.value)}
                        bg="gray.700"
                      >
                        <option value="time-based">Time-Based (Target Times)</option>
                        <option value="exponential">Simple Exponential</option>
                      </Select>
                      
                      {clickCostMode === 'exponential' && (
                        <>
                          <NumberControl
                            label="Cost Base"
                            value={clickCostBase}
                            onChange={setClickCostBase}
                            min={1}
                            max={1000}
                            step={1}
                            precision={0}
                          />
                          <NumberControl
                            label="Cost Multiplier Per Level"
                            value={clickCostMult}
                            onChange={setClickCostMult}
                            min={1.1}
                            max={10}
                            step={0.1}
                          />
                        </>
                      )}
                    </VStack>
                  </AccordionPanel>
                </AccordionItem>

                <AccordionItem>
                  <AccordionButton>
                    <Box flex="1" textAlign="left" fontWeight="bold">
                      💎 Auto-Generation Costs
                    </Box>
                    <AccordionIcon />
                  </AccordionButton>
                  <AccordionPanel>
                    <VStack spacing={4} align="stretch">
                      <Select
                        value={autoCostMode}
                        onChange={(e) => setAutoCostMode(e.target.value)}
                        bg="gray.700"
                      >
                        <option value="time-based">Time-Based (Target Times)</option>
                        <option value="exponential">Simple Exponential</option>
                      </Select>
                      
                      <NumberControl
                        label="Auto Cost Multiplier (vs Click)"
                        value={autoCostMult}
                        onChange={setAutoCostMult}
                        min={1.0}
                        max={5.0}
                        step={0.1}
                      />
                      
                      {autoCostMode === 'exponential' && (
                        <>
                          <NumberControl
                            label="Cost Base"
                            value={autoCostBase}
                            onChange={setAutoCostBase}
                            min={1}
                            max={1000}
                            step={1}
                            precision={0}
                          />
                          <NumberControl
                            label="Cost Multiplier Per Level"
                            value={autoCostExpMult}
                            onChange={setAutoCostExpMult}
                            min={1.1}
                            max={10}
                            step={0.1}
                          />
                        </>
                      )}
                    </VStack>
                  </AccordionPanel>
                </AccordionItem>

              </Accordion>
            </VStack>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default ProgressionTuner;
