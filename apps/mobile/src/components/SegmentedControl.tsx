import { Button, XStack } from 'tamagui';

interface Segment {
  key: string;
  label: string;
}

interface SegmentedControlProps {
  segments: Segment[];
  selectedSegment: string;
  onSelectSegment: (key: string) => void;
}

export function SegmentedControl({
  segments,
  selectedSegment,
  onSelectSegment,
}: SegmentedControlProps) {
  return (
    <XStack
      backgroundColor="$gray4"
      borderRadius="$4"
      padding="$1"
    >
      {segments.map((segment) => (
        <Button
          key={segment.key}
          flex={1}
          size="$3"
          backgroundColor={selectedSegment === segment.key ? '$background' : 'transparent'}
          color={selectedSegment === segment.key ? '$color' : '$gray10'}
          fontWeight={selectedSegment === segment.key ? '600' : '400'}
          borderRadius="$3"
          onPress={() => onSelectSegment(segment.key)}
          pressStyle={{
            backgroundColor: selectedSegment === segment.key ? '$background' : '$gray5',
          }}
        >
          {segment.label}
        </Button>
      ))}
    </XStack>
  );
}
