import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import {
  Box,
  Button,
  FormControl,
  Textarea,
  VStack,
  Heading,
  Text,
  Container,
  useToast,
  useColorModeValue,
  SlideFade
} from '@chakra-ui/react'

export default function Onboarding() {
  const [focus, setFocus] = useState('')
  const setYearlyFocus = useStore((state) => state.setYearlyFocus)
  const navigate = useNavigate()
  const toast = useToast()
  
  const bg = useColorModeValue('white', 'gray.800')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!focus.trim()) {
      toast({
        title: "Required",
        description: "Please set your yearly focus to continue.",
        status: "error",
        duration: 3000,
        isClosable: true,
      })
      return
    }

    setYearlyFocus(focus)
    navigate('/')
  }

  return (
    <Container maxW="container.sm" centerContent h="100vh" justifyContent="center">
      <SlideFade in={true} offsetY="20px" style={{ width: '100%' }}>
        <Box 
          w="full" 
          maxW="md" 
          p={8} 
          bg={bg}
          borderRadius="xl" 
          boxShadow="lg"
          mx="auto"
        >
          <VStack spacing={8} align="stretch">
            <VStack spacing={2} textAlign="center">
              <Heading as="h1" size="lg">Set Your Yearly Focus</Heading>
              <Text color="gray.500">
                What is your one big goal for 2026?
              </Text>
            </VStack>
            
            <form onSubmit={handleSubmit}>
              <VStack spacing={6}>
                <FormControl>
                  <Textarea
                    value={focus}
                    onChange={(e) => setFocus(e.target.value)}
                    placeholder="e.g., Become my best self, Run a marathon, Launch my startup..."
                    size="lg"
                    minH="150px"
                    autoFocus
                  />
                </FormControl>

                <Button
                  type="submit"
                  colorScheme="blue"
                  size="lg"
                  w="full"
                >
                  Set Focus
                </Button>
              </VStack>
            </form>
          </VStack>
        </Box>
      </SlideFade>
    </Container>
  )
}
