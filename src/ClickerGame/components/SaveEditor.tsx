import { 
  Box, 
  VStack, 
  HStack, 
  Text, 
  Button, 
  Modal, 
  ModalOverlay, 
  ModalContent, 
  ModalHeader, 
  ModalBody, 
  ModalCloseButton,
  useDisclosure,
  Code,
  Divider,
  Badge,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Input,
  useToast,
  IconButton,
} from '@chakra-ui/react';
import { FC, useState } from 'react';
import { 
  getSaveData, 
  getAllRegisteredPaths, 
  getRegistryInfo, 
  resetGameState,
  updateSaveValue
} from '../atoms/createGameStateAtom';

const SaveEditor: FC = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [saveData, setSaveData] = useState<Record<string, any>>({});
  const [registryInfo, setRegistryInfo] = useState<Record<string, any>>({});
  const [editingPath, setEditingPath] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const toast = useToast();

  const loadSaveData = () => {
    setSaveData(getSaveData());
    setRegistryInfo(getRegistryInfo());
  };

  const handleOpen = () => {
    loadSaveData();
    onOpen();
  };

  const handleReset = () => {
    if (confirm('⚠️ DANGER: This will completely reset your game and reload the page. All progress will be lost forever. Are you absolutely sure?')) {
      resetGameState();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(saveData, null, 2));
    toast({
      title: "Copied to clipboard!",
      description: "Save data copied to clipboard",
      status: "success",
      duration: 2000,
      isClosable: true,
    });
  };

  const startEditing = (path: string, currentValue: any) => {
    setEditingPath(path);
    setEditValue(String(currentValue));
  };

  const cancelEditing = () => {
    setEditingPath(null);
    setEditValue('');
  };

  const saveEdit = () => {
    if (editingPath) {
      const success = updateSaveValue(editingPath, editValue);
      if (success) {
        // Refresh data to show the update
        loadSaveData();
        toast({
          title: "Value updated!",
          description: `Successfully updated ${editingPath}`,
          status: "success",
          duration: 2000,
          isClosable: true,
        });
      } else {
        toast({
          title: "Update failed",
          description: "Failed to update the value. Check console for details.",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      }
      cancelEditing();
    }
  };

  const getNestedValue = (obj: any, path: string): any => {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  };

  const registeredPaths = getAllRegisteredPaths();

  return (
    <>
      <Button
        size="sm"
        bg="linear-gradient(135deg, #3182ce 0%, #553c9a 100%)"
        color="white"
        border="1px solid"
        borderColor="blue.400"
        _hover={{ 
          transform: "translateY(-2px) scale(1.05)",
          boxShadow: "0 8px 20px rgba(59, 130, 246, 0.4)",
          bg: "linear-gradient(135deg, #2c5aa0 0%, #44337a 100%)"
        }}
        _active={{ transform: "translateY(0) scale(1.02)" }}
        transition="all 0.2s"
        borderRadius="lg"
        fontWeight="semibold"
        onClick={handleOpen}
        leftIcon={<Text fontSize="xs">⚙️</Text>}
      >
        Save Editor
      </Button>

      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay bg="blackAlpha.700" backdropFilter="blur(10px)" />
        <ModalContent 
          bg="linear-gradient(135deg, #1a202c 0%, #2d3748 50%, #1a202c 100%)"
          color="white" 
          maxW="900px"
          borderRadius="xl"
          border="1px solid"
          borderColor="blue.500"
          boxShadow="0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(59, 130, 246, 0.3)"
        >
          <ModalHeader 
            fontSize="2xl" 
            fontWeight="bold"
            bgGradient="linear(to-r, blue.400, purple.400)"
            bgClip="text"
            textAlign="center"
            pb={2}
          >
            ⚙️ Game Save Editor
          </ModalHeader>
          <ModalCloseButton 
            size="lg"
            _hover={{ bg: "red.500", transform: "scale(1.1)" }}
            transition="all 0.2s"
          />
          <ModalBody pb={6}>
            <VStack spacing={6} align="stretch">
              
              {/* Save Actions */}
              <Box 
                p={6} 
                bg="linear-gradient(135deg, rgba(45, 55, 72, 0.8) 0%, rgba(26, 32, 44, 0.9) 100%)"
                borderRadius="xl"
                border="1px solid"
                borderColor="gray.600"
                boxShadow="inner 0 2px 4px 0 rgba(0, 0, 0, 0.3)"
              >
                <Text 
                  fontSize="lg" 
                  fontWeight="bold" 
                  mb={4}
                  bgGradient="linear(to-r, cyan.400, blue.400)"
                  bgClip="text"
                >
                  🎮 Save Actions
                </Text>
                <HStack spacing={4}>
                  <Button 
                    size="md" 
                    colorScheme="blue" 
                    onClick={loadSaveData}
                    leftIcon={<Text>🔄</Text>}
                    _hover={{ transform: "translateY(-2px)", boxShadow: "lg" }}
                    transition="all 0.2s"
                  >
                    Refresh Data
                  </Button>
                  <Button 
                    size="md" 
                    colorScheme="green" 
                    onClick={copyToClipboard}
                    leftIcon={<Text>📋</Text>}
                    _hover={{ transform: "translateY(-2px)", boxShadow: "lg" }}
                    transition="all 0.2s"
                  >
                    Copy Save JSON
                  </Button>
                  <Button 
                    size="md" 
                    colorScheme="red" 
                    onClick={handleReset}
                    leftIcon={<Text>🗑️</Text>}
                    _hover={{ transform: "translateY(-2px)", boxShadow: "lg" }}
                    transition="all 0.2s"
                  >
                    Reset Game
                  </Button>
                </HStack>
              </Box>

              {/* Registry Overview */}
              <Box 
                p={6} 
                bg="linear-gradient(135deg, rgba(45, 55, 72, 0.6) 0%, rgba(26, 32, 44, 0.8) 100%)"
                borderRadius="xl"
                border="1px solid"
                borderColor="purple.500"
                boxShadow="0 8px 25px -8px rgba(139, 92, 246, 0.3)"
              >
                <Text 
                  fontSize="lg" 
                  fontWeight="bold" 
                  mb={2}
                  bgGradient="linear(to-r, purple.400, pink.400)"
                  bgClip="text"
                >
                  📊 Registered Game State Paths
                </Text>
                <Text fontSize="sm" color="gray.300" mb={4}>
                  {registeredPaths.length} game state atoms registered
                </Text>
                <VStack align="stretch" spacing={3}>
                  {registeredPaths.map(path => {
                    const currentValue = getNestedValue(saveData, path) ?? registryInfo[path]?.defaultValue;
                    const isEditing = editingPath === path;
                    
                    return (
                      <VStack 
                        key={path} 
                        align="stretch"
                        p={3} 
                        bg="rgba(45, 55, 72, 0.5)"
                        borderRadius="lg"
                        border="1px solid"
                        borderColor={isEditing ? "green.400" : "gray.600"}
                        _hover={{ 
                          borderColor: isEditing ? "green.400" : "blue.400", 
                          bg: isEditing ? "rgba(34, 197, 94, 0.1)" : "rgba(59, 130, 246, 0.1)",
                          transform: "translateY(-1px)"
                        }}
                        transition="all 0.2s"
                        spacing={2}
                      >
                        <HStack justify="space-between">
                          <Text fontSize="sm" fontFamily="mono" color="cyan.300" fontWeight="medium">
                            {path}
                          </Text>
                          <Badge 
                            colorScheme="blue" 
                            fontSize="xs" 
                            px={2} 
                            py={1}
                            borderRadius="full"
                          >
                            {typeof registryInfo[path]?.defaultValue}
                          </Badge>
                        </HStack>
                        
                        <HStack spacing={2}>
                          <Text fontSize="xs" color="gray.400" minW="fit-content">
                            Current:
                          </Text>
                          {isEditing ? (
                            <HStack spacing={2} flex={1}>
                              <Input
                                size="sm"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                bg="gray.700"
                                border="1px solid"
                                borderColor="green.400"
                                _focus={{ borderColor: "green.300", boxShadow: "0 0 0 1px rgba(34, 197, 94, 0.6)" }}
                                fontSize="xs"
                                fontFamily="mono"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveEdit();
                                  if (e.key === 'Escape') cancelEditing();
                                }}
                              />
                              <IconButton
                                size="xs"
                                aria-label="Save"
                                icon={<Text fontSize="xs">✓</Text>}
                                colorScheme="green"
                                onClick={saveEdit}
                              />
                              <IconButton
                                size="xs"
                                aria-label="Cancel"
                                icon={<Text fontSize="xs">✕</Text>}
                                colorScheme="red"
                                onClick={cancelEditing}
                              />
                            </HStack>
                          ) : (
                            <HStack spacing={2} flex={1}>
                              <Text 
                                fontSize="xs" 
                                fontFamily="mono" 
                                color="white" 
                                bg="gray.700" 
                                px={2} 
                                py={1} 
                                borderRadius="md"
                                cursor="pointer"
                                _hover={{ bg: "gray.600" }}
                                onClick={() => startEditing(path, currentValue)}
                                flex={1}
                              >
                                {JSON.stringify(currentValue)}
                              </Text>
                              <IconButton
                                size="xs"
                                aria-label="Edit"
                                icon={<Text fontSize="xs">✏️</Text>}
                                colorScheme="blue"
                                variant="ghost"
                                onClick={() => startEditing(path, currentValue)}
                              />
                            </HStack>
                          )}
                        </HStack>
                      </VStack>
                    );
                  })}
                </VStack>
              </Box>

              <Divider borderColor="gray.600" />

              {/* Save Data Viewer */}
              <Accordion allowMultiple defaultIndex={[]}>
                <AccordionItem>
                  <AccordionButton>
                    <Box flex="1" textAlign="left">
                      <Text fontWeight="bold">Raw Save Data</Text>
                      <Text fontSize="sm" color="gray.400">
                        View the actual localStorage JSON
                      </Text>
                    </Box>
                    <AccordionIcon />
                  </AccordionButton>
                  <AccordionPanel>
                    <Box 
                      p={4} 
                      bg="gray.800" 
                      borderRadius="md" 
                      maxH="400px" 
                      overflowY="auto"
                    >
                      <Text 
                        fontFamily="mono"
                        fontSize="xs"
                        color="green.200"
                        whiteSpace="pre-wrap"
                        lineHeight="1.4"
                      >
                        {JSON.stringify(saveData, null, 2)}
                      </Text>
                    </Box>
                  </AccordionPanel>
                </AccordionItem>

                <AccordionItem>
                  <AccordionButton>
                    <Box flex="1" textAlign="left">
                      <Text fontWeight="bold">Registry Information</Text>
                      <Text fontSize="sm" color="gray.400">
                        Default values and atom metadata
                      </Text>
                    </Box>
                    <AccordionIcon />
                  </AccordionButton>
                  <AccordionPanel>
                    <VStack align="stretch" spacing={3}>
                      {Object.entries(registryInfo).map(([path, info]) => (
                        <Box key={path} p={3} bg="gray.800" borderRadius="md">
                          <VStack align="stretch" spacing={2}>
                            <HStack justify="space-between">
                              <Text fontSize="sm" fontFamily="mono" color="cyan.300">
                                {path}
                              </Text>
                              <Badge colorScheme="blue" fontSize="xs">
                                {typeof info.defaultValue}
                              </Badge>
                            </HStack>
                            <Text fontSize="sm" color="yellow.300">
                              Default: <Text as="span" color="white" fontFamily="mono">
                                {JSON.stringify(info.defaultValue)}
                              </Text>
                            </Text>
                          </VStack>
                        </Box>
                      ))}
                    </VStack>
                  </AccordionPanel>
                </AccordionItem>
              </Accordion>

              {/* Debug Info */}
              <Box p={3} bg="gray.800" borderRadius="md">
                <Text fontSize="xs" color="gray.500" textAlign="center">
                  Save Editor v1.0 • {Object.keys(saveData).length} save properties • 
                  Last saved: {saveData.lastSaved ? new Date(saveData.lastSaved).toLocaleString() : 'Never'}
                </Text>
              </Box>

            </VStack>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default SaveEditor;
