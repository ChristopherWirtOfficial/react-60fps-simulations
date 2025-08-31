import { Box, HStack, Text, Button } from '@chakra-ui/react';
import { FC } from 'react';
import { resetGameState } from '../atoms/createGameStateAtom';
import SaveEditor from './SaveEditor';

const SaveIndicator: FC = () => {
  return (
    <HStack spacing={4} fontSize="sm" color="gray.400">
      <Text>Auto-saved</Text>
      <SaveEditor />
    </HStack>
  );
};

export default SaveIndicator;
