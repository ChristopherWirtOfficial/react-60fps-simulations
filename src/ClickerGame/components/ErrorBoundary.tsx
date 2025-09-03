import React from 'react';
import { Box, Text, Button, VStack } from '@chakra-ui/react';
import { clearSaveData } from '../atoms/createGameStateAtom';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box 
          p={8} 
          bg="red.900" 
          borderRadius="lg" 
          border="2px solid" 
          borderColor="red.500"
          m={4}
        >
          <VStack spacing={4}>
            <Text fontSize="xl" fontWeight="bold" color="red.200">
              🚨 Game Crashed
            </Text>
            <Text color="red.300" textAlign="center">
              {this.state.error?.message || 'Something went wrong'}
            </Text>
            <Text fontSize="sm" color="red.400" textAlign="center">
              This might be due to save data incompatibility after the big number migration.
            </Text>
            <Button 
              colorScheme="red" 
              onClick={() => {
                // Clear save and reload
                clearSaveData();
                window.location.reload();
              }}
            >
              Clear Save & Reload
            </Button>
            <Button 
              variant="outline" 
              colorScheme="red" 
              onClick={() => this.setState({ hasError: false })}
            >
              Try Again
            </Button>
          </VStack>
        </Box>
      );
    }

    return this.props.children;
  }
}
