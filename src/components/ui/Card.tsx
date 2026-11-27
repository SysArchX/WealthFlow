import { View, type ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  children: React.ReactNode;
}

/** Superfície padrão: muda de cor apenas pelas variáveis de tema. */
export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <View
      className={`rounded-card border border-line bg-surface ${className}`}
      {...rest}
    >
      {children}
    </View>
  );
}
