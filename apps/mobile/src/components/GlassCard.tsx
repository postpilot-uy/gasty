import { Card, CardProps, styled } from 'tamagui';

export const GlassCard = styled(Card, {
  name: 'GlassCard',
  backgroundColor: '$glass',
  borderRadius: '$6',
  borderWidth: 1,
  borderColor: '$glassBorder',
  overflow: 'hidden',

  variants: {
    elevated: {
      true: {
        shadowColor: '$primary',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 8,
      },
    },
    hoverable: {
      true: {
        pressStyle: {
          backgroundColor: '$glassHover',
          scale: 0.98,
        },
      },
    },
  } as const,
});

export type GlassCardProps = CardProps & {
  elevated?: boolean;
  hoverable?: boolean;
};
