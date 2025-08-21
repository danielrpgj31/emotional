import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import theme from '../styles/theme';

// Ícone de voltar
const BackIcon = ({ color = theme.colors.textPrimary, size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
  </Svg>
);

// Ícone de lâmpada para insights
const LightBulbIcon = ({ color = theme.colors.accent, size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M9 21c0 .5.4 1 1 1h4c.6 0 1-.5 1-1v-1H9v1zm3-19C8.1 2 5 5.1 5 9c0 2.4 1.2 4.5 3 5.7V17c0 .5.4 1 1 1h6c.6 0 1-.5 1-1v-2.3c1.8-1.3 3-3.4 3-5.7 0-3.9-3.1-7-7-7z" />
  </Svg>
);

// Ícone de pergunta
const QuestionIcon = ({ color = theme.colors.secondary, size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z" />
  </Svg>
);

// Ícone de escrita
const WriteIcon = ({ color = theme.colors.primary, size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
  </Svg>
);

const SelfKnowledgeScreen = ({ navigation }) => {
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [reflection, setReflection] = useState('');

  const exercises = [
    {
      id: 1,
      title: 'Reflexão Diária',
      description: 'Como você se sentiu hoje? O que aprendeu sobre si mesmo?',
      icon: QuestionIcon,
      color: theme.colors.secondary,
      questions: [
        'Como você se sentiu ao acordar hoje?',
        'Qual foi o momento mais desafiador do seu dia?',
        'O que você fez bem hoje?',
        'O que você gostaria de melhorar amanhã?'
      ]
    },
    {
      id: 2,
      title: 'Valores Pessoais',
      description: 'Identifique e reflita sobre seus valores fundamentais',
      icon: LightBulbIcon,
      color: theme.colors.accent,
      questions: [
        'Quais são os 3 valores mais importantes para você?',
        'Como esses valores se manifestam em suas ações diárias?',
        'Há algum conflito entre seus valores e suas ações atuais?',
        'Como você pode alinhar melhor sua vida aos seus valores?'
      ]
    },
    {
      id: 3,
      title: 'Padrões Emocionais',
      description: 'Explore seus padrões de resposta emocional',
      icon: WriteIcon,
      color: theme.colors.primary,
      questions: [
        'Quais situações tendem a despertar emoções intensas em você?',
        'Como você costuma reagir quando se sente estressado?',
        'Que estratégias você usa para se acalmar?',
        'Quais emoções você tem mais dificuldade de expressar?'
      ]
    }
  ];

  const handleSaveReflection = () => {
    if (!reflection.trim()) {
      Alert.alert('Atenção', 'Por favor, escreva sua reflexão antes de salvar.');
      return;
    }

    const reflectionData = {
      exerciseId: selectedExercise.id,
      exerciseTitle: selectedExercise.title,
      content: reflection,
      timestamp: new Date().toISOString()
    };

    console.log('Reflexão salva:', reflectionData);
    Alert.alert(
      'Sucesso!',
      'Sua reflexão foi salva com sucesso!',
      [
        {
          text: 'OK',
          onPress: () => {
            setReflection('');
            setSelectedExercise(null);
          }
        }
      ]
    );
  };

  const ExerciseCard = ({ exercise }) => {
    const IconComponent = exercise.icon;
    
    return (
      <TouchableOpacity 
        style={styles.exerciseCard}
        onPress={() => setSelectedExercise(exercise)}
        activeOpacity={0.7}
      >
        <View style={[styles.exerciseIconContainer, { backgroundColor: `${exercise.color}15` }]}>
          <IconComponent color={exercise.color} size={28} />
        </View>
        <View style={styles.exerciseContent}>
          <Text style={styles.exerciseTitle}>{exercise.title}</Text>
          <Text style={styles.exerciseDescription}>{exercise.description}</Text>
        </View>
        <View style={styles.arrow}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill={theme.colors.textLight}>
            <Path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
          </Svg>
        </View>
      </TouchableOpacity>
    );
  };

  if (selectedExercise) {
    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => setSelectedExercise(null)}
          >
            <BackIcon />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{selectedExercise.title}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.exerciseDetailCard}>
              <Text style={styles.exerciseDetailTitle}>Perguntas para Reflexão</Text>
              
              {selectedExercise.questions.map((question, index) => (
                <View key={index} style={styles.questionContainer}>
                  <Text style={styles.questionNumber}>{index + 1}.</Text>
                  <Text style={styles.questionText}>{question}</Text>
                </View>
              ))}

              <Text style={styles.reflectionLabel}>Sua Reflexão:</Text>
              <TextInput
                style={styles.reflectionInput}
                placeholder="Escreva suas reflexões aqui..."
                placeholderTextColor={theme.colors.textLight}
                value={reflection}
                onChangeText={setReflection}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
              />

              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleSaveReflection}
              >
                <Text style={styles.saveButtonText}>Salvar Reflexão</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <BackIcon />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Autoconhecimento</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.pageTitle}>Exercícios de Autoconhecimento</Text>
          <Text style={styles.pageSubtitle}>
            Explore exercícios e reflexões para conhecer melhor a si mesmo
          </Text>

          <View style={styles.exercisesContainer}>
            {exercises.map((exercise) => (
              <ExerciseCard key={exercise.id} exercise={exercise} />
            ))}
          </View>

          <View style={styles.tipCard}>
            <LightBulbIcon size={32} />
            <Text style={styles.tipTitle}>Dica</Text>
            <Text style={styles.tipText}>
              Reserve alguns minutos diários para reflexão. O autoconhecimento é um processo contínuo que requer prática e paciência.
            </Text>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    padding: theme.spacing.xs,
  },
  headerTitle: {
    ...theme.typography.styles.h3,
    color: theme.colors.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.lg,
  },
  pageTitle: {
    ...theme.typography.styles.h1,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
    color: theme.colors.primary,
  },
  pageSubtitle: {
    ...theme.typography.styles.bodySmall,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    color: theme.colors.textSecondary,
  },
  exercisesContainer: {
    marginBottom: theme.spacing.xl,
  },
  exerciseCard: {
    ...theme.components.card,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
  },
  exerciseIconContainer: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  exerciseContent: {
    flex: 1,
  },
  exerciseTitle: {
    ...theme.typography.styles.body,
    fontWeight: theme.typography.weights.semibold,
    marginBottom: theme.spacing.xs,
  },
  exerciseDescription: {
    ...theme.typography.styles.bodySmall,
  },
  arrow: {
    marginLeft: theme.spacing.sm,
  },
  exerciseDetailCard: {
    ...theme.components.card,
  },
  exerciseDetailTitle: {
    ...theme.typography.styles.h3,
    marginBottom: theme.spacing.lg,
    color: theme.colors.primary,
  },
  questionContainer: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
    alignItems: 'flex-start',
  },
  questionNumber: {
    ...theme.typography.styles.body,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.primary,
    marginRight: theme.spacing.sm,
    minWidth: 20,
  },
  questionText: {
    ...theme.typography.styles.body,
    flex: 1,
    lineHeight: 24,
  },
  reflectionLabel: {
    ...theme.typography.styles.body,
    fontWeight: theme.typography.weights.semibold,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    color: theme.colors.textPrimary,
  },
  reflectionInput: {
    ...theme.components.input,
    height: 150,
    textAlignVertical: 'top',
    marginBottom: theme.spacing.lg,
  },
  saveButton: {
    ...theme.components.button.primary,
    alignItems: 'center',
  },
  saveButtonText: {
    color: theme.colors.surface,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
  },
  tipCard: {
    ...theme.components.card,
    alignItems: 'center',
    backgroundColor: `${theme.colors.accent}10`,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.accent,
  },
  tipTitle: {
    ...theme.typography.styles.h3,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    color: theme.colors.accent,
  },
  tipText: {
    ...theme.typography.styles.body,
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default SelfKnowledgeScreen;