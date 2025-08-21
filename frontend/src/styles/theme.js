// Design System para Aplicação de Psicologia

export const colors = {
  // Cores principais - tons calmos e profissionais
  primary: '#4A90E2',      // Azul sereno
  primaryDark: '#357ABD',  // Azul mais escuro
  primaryLight: '#7BB3F0', // Azul claro
  
  // Cores secundárias
  secondary: '#6B73FF',    // Roxo suave
  accent: '#50C878',       // Verde esperança
  warning: '#F39C12',      // Laranja suave
  
  // Tons neutros
  background: '#FAFBFC',   // Branco suave
  surface: '#FFFFFF',      // Branco puro
  card: '#F8F9FA',        // Cinza muito claro
  
  // Textos
  textPrimary: '#2C3E50',  // Cinza escuro
  textSecondary: '#7F8C8D', // Cinza médio
  textLight: '#BDC3C7',    // Cinza claro
  
  // Estados
  success: '#27AE60',      // Verde sucesso
  error: '#E74C3C',        // Vermelho suave
  info: '#3498DB',         // Azul informativo
  
  // Bordas e divisores
  border: '#E1E8ED',       // Cinza muito claro
  divider: '#F1F3F4',     // Cinza quase branco
};

export const typography = {
  // Tamanhos de fonte
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  
  // Pesos de fonte
  weights: {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  
  // Estilos de texto
  styles: {
    h1: {
      fontSize: 32,
      fontWeight: '700',
      color: colors.textPrimary,
      lineHeight: 40,
    },
    h2: {
      fontSize: 24,
      fontWeight: '600',
      color: colors.textPrimary,
      lineHeight: 32,
    },
    h3: {
      fontSize: 20,
      fontWeight: '600',
      color: colors.textPrimary,
      lineHeight: 28,
    },
    body: {
      fontSize: 16,
      fontWeight: '400',
      color: colors.textPrimary,
      lineHeight: 24,
    },
    bodySmall: {
      fontSize: 14,
      fontWeight: '400',
      color: colors.textSecondary,
      lineHeight: 20,
    },
    caption: {
      fontSize: 12,
      fontWeight: '400',
      color: colors.textLight,
      lineHeight: 16,
    },
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 50,
};

export const shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

// Componentes base reutilizáveis
export const components = {
  button: {
    primary: {
      backgroundColor: colors.primary,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: borderRadius.lg,
      ...shadows.small,
    },
    secondary: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.primary,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: borderRadius.lg,
    },
  },
  
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.medium,
  },
  
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
  },
};

export default {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  components,
};