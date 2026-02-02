import { useState } from 'react';
import { Platform, Pressable } from 'react-native';
import { Input, Text, YStack } from 'tamagui';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';

interface DateInputProps {
  value: Date;
  onChange: (date: Date) => void;
  maximumDate?: Date;
  minimumDate?: Date;
}

export function DateInput({ value, onChange, maximumDate, minimumDate }: DateInputProps) {
  const [showPicker, setShowPicker] = useState(Platform.OS === 'ios');

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (selectedDate) {
      onChange(selectedDate);
    }
  };

  if (Platform.OS === 'ios') {
    return (
      <DateTimePicker
        value={value}
        mode="date"
        display="default"
        onChange={handleChange}
        maximumDate={maximumDate}
        minimumDate={minimumDate}
      />
    );
  }

  return (
    <YStack>
      <Pressable onPress={() => setShowPicker(true)}>
        <Input
          value={formatDate(value)}
          editable={false}
          pointerEvents="none"
        />
      </Pressable>
      {showPicker && (
        <DateTimePicker
          value={value}
          mode="date"
          display="default"
          onChange={handleChange}
          maximumDate={maximumDate}
          minimumDate={minimumDate}
        />
      )}
    </YStack>
  );
}
