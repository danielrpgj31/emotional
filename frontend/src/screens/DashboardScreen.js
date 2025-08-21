import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useAuth } from '../contexts/AuthContext';
import theme from '../styles/theme';

// Ícone de coração para Gestão da Emoção
const HeartIcon = ({ size = 40, color = theme.colors.primary }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </Svg>
);

// Ícone de espelho para Autoconhecimento
const MirrorIcon = ({ size = 40, color = theme.colors.secondary }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-2-6c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm-2-4c.55 0 1-.45 1-1s-.45-1-1-1-1 .45-1 1 .45 1 1 1zm6 0c.55 0 1-.45 1-1s-.45-1-1-1-1 .45-1 1 .45 1 1 1z" />
  </Svg>
);

// Ícone de gráfico para relatórios
const ChartIcon = ({ size = 40, color = theme.colors.accent }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
  </Svg>
);

// Ícone de configurações
const SettingsIcon = ({ size = 40, color = theme.colors.textSecondary }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.07-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61 l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41 h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.74,8.87 C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.82,11.69,4.82,12s0.02,0.64,0.07,0.94l-2.03,1.58 c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54 c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.44-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96 c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.47-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6 s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z" />
  </Svg>
);

const DashboardScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const userName = user?.name || 'Usuário';

  const handleLogout = () => {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair da sua conta?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  const modules = [
    {
      id: 1,
      title: 'Gestão da Emoção',
      description: 'Registre e acompanhe suas emoções diárias',
      icon: HeartIcon,
      color: theme.colors.primary,
      onPress: () => navigation.navigate('EmotionManagement')
    },
    {
      id: 2,
      title: 'Autoconhecimento',
      description: 'Exercícios e reflexões para se conhecer melhor',
      icon: MirrorIcon,
      color: theme.colors.secondary,
      onPress: () => navigation.navigate('SelfKnowledge')
    },
    {
      id: 3,
      title: 'Relatórios',
      description: 'Visualize padrões e insights das suas emoções',
      icon: ChartIcon,
      color: theme.colors.accent,
      onPress: () => console.log('Relatórios - Em desenvolvimento')
    },
    {
      id: 4,
      title: 'Configurações',
      description: 'Personalize sua experiência no aplicativo',
      icon: SettingsIcon,
      color: theme.colors.textLight,
      onPress: () => console.log('Configurações - Em desenvolvimento')
    }
  ];

  const ModuleCard = ({ module }) => {
    const IconComponent = module.icon;
    
    return (
      <TouchableOpacity 
        style={styles.moduleCard}
        onPress={module.onPress}
        activeOpacity={0.7}
      >
        <View style={[styles.iconContainer, { backgroundColor: `${module.color}15` }]}>
          <IconComponent color={module.color} size={32} />
        </View>
        <View style={styles.moduleContent}>
          <Text style={styles.moduleTitle}>{module.title}</Text>
          <Text style={styles.moduleDescription}>{module.description}</Text>
        </View>
        <View style={styles.arrow}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill={theme.colors.textLight}>
            <Path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
          </Svg>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Olá, {userName}!</Text>
            <Text style={styles.welcomeText}>Como você está se sentindo hoje?</Text>
          </View>
          <TouchableOpacity style={styles.profileButton} onPress={handleLogout}>
            <View style={styles.profileIcon}>
              <Text style={styles.profileInitial}>{userName.charAt(0).toUpperCase()}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Emoções registradas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>7</Text>
            <Text style={styles.statLabel}>Dias consecutivos</Text>
          </View>
        </View>

        {/* Modules */}
        <View style={styles.modulesContainer}>
          <Text style={styles.sectionTitle}>Módulos Principais</Text>
          {modules.map((module) => (
            <ModuleCard key={module.id} module={module} />
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <Text style={styles.sectionTitle}>Ações Rápidas</Text>
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('EmotionManagement')}
          >
            <HeartIcon size={24} color={theme.colors.surface} />
            <Text style={styles.quickActionText}>Registrar Emoção</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  greeting: {
    ...theme.typography.styles.h2,
    color: theme.colors.textPrimary,
  },
  welcomeText: {
    ...theme.typography.styles.bodySmall,
    marginTop: theme.spacing.xs,
  },
  profileButton: {
    padding: theme.spacing.xs,
  },
  profileIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: {
    color: theme.colors.surface,
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    ...theme.components.card,
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
  },
  statNumber: {
    ...theme.typography.styles.h2,
    color: theme.colors.primary,
  },
  statLabel: {
    ...theme.typography.styles.caption,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  modulesContainer: {
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    ...theme.typography.styles.h3,
    marginBottom: theme.spacing.md,
  },
  moduleCard: {
    ...theme.components.card,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  moduleContent: {
    flex: 1,
  },
  moduleTitle: {
    ...theme.typography.styles.body,
    fontWeight: theme.typography.weights.semibold,
    marginBottom: theme.spacing.xs,
  },
  moduleDescription: {
    ...theme.typography.styles.bodySmall,
  },
  arrow: {
    marginLeft: theme.spacing.sm,
  },
  quickActionsContainer: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  quickActionButton: {
    ...theme.components.button.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
  },
  quickActionText: {
    color: theme.colors.surface,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
  },
});

export default DashboardScreen;