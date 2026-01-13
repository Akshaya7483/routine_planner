import { useState } from 'react'
import { useStore } from '../store/useStore'
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  RadioGroup,
  Radio,
  HStack,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
} from '@chakra-ui/react'

export default function HabitForm({ onClose }) {
  const addHabit = useStore((state) => state.addHabit)
  const [name, setName] = useState('')
  const [type, setType] = useState('daily')
  const [frequency, setFrequency] = useState(1)
  const [reminderTime, setReminderTime] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return

    addHabit({
      name,
      type,
      frequency: type === 'daily' ? 'daily' : frequency,
      reminders: reminderTime ? [reminderTime] : [],
    })
    onClose()
  }

  return (
    <Modal isOpen={true} onClose={onClose} isCentered>
      <ModalOverlay backdropFilter="blur(4px)" />
      <ModalContent>
        <ModalHeader>Add New Habit</ModalHeader>
        <ModalCloseButton />
        
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Habit Name</FormLabel>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Read 10 pages"
                  autoFocus
                />
              </FormControl>

              <FormControl>
                <FormLabel>Type</FormLabel>
                <RadioGroup onChange={setType} value={type}>
                  <HStack spacing={4}>
                    <Radio value="daily">Daily</Radio>
                    <Radio value="weekly">Weekly</Radio>
                  </HStack>
                </RadioGroup>
              </FormControl>

              {type === 'weekly' && (
                <FormControl isRequired>
                  <FormLabel>Times per week</FormLabel>
                  <NumberInput 
                    min={1} 
                    max={7} 
                    value={frequency} 
                    onChange={(_, val) => setFrequency(val)}
                  >
                    <NumberInputField />
                    <NumberInputStepper>
                      <NumberIncrementStepper />
                      <NumberDecrementStepper />
                    </NumberInputStepper>
                  </NumberInput>
                </FormControl>
              )}

              <FormControl>
                <FormLabel>Reminder Time (Optional)</FormLabel>
                <Input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                />
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="blue" type="submit">
              Create Habit
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  )
}
