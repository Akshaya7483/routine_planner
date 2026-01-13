import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  Text,
  Container,
  useToast,
  useColorModeValue
} from '@chakra-ui/react'

export default function Login() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const login = useStore((state) => state.login)
  const navigate = useNavigate()
  const toast = useToast()
  
  const bg = useColorModeValue('white', 'gray.800')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!identifier.trim() || !password.trim()) {
      toast({
        title: "Required",
        description: "Please enter your email/phone and password.",
        status: "error",
        duration: 3000,
        isClosable: true,
      })
      return
    }

    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ identifier, password }),
      })

      const data = await response.json()

      if (response.ok) {
        login(data.user)
        navigate('/onboarding')
      } else {
        toast({
          title: "Login Failed",
          description: data.message || "Invalid credentials",
          status: "error",
          duration: 3000,
          isClosable: true,
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        status: "error",
        duration: 3000,
        isClosable: true,
      })
    }
  }

  return (
    <Container maxW="container.sm" centerContent h="100vh" justifyContent="center">
      <Box 
        w="full" 
        maxW="md" 
        p={8} 
        bg={bg}
        borderRadius="xl" 
        boxShadow="lg"
      >
        <VStack spacing={8} align="stretch">
          <VStack spacing={2} textAlign="center">
            <Heading as="h1" size="xl">Routine Planner</Heading>
            <Text color="gray.500">
              Discipline over motivation. Track your journey.
            </Text>
          </VStack>
          
          <form onSubmit={handleSubmit}>
            <VStack spacing={6}>
              <FormControl isRequired>
                <FormLabel>Email or Phone</FormLabel>
                <Input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your email or phone"
                  size="lg"
                  autoFocus
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Password</FormLabel>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  size="lg"
                />
              </FormControl>

              <Button
                type="submit"
                colorScheme="blue"
                size="lg"
                w="full"
              >
                Login
              </Button>
            </VStack>
          </form>
        </VStack>
      </Box>
    </Container>
  )
}
