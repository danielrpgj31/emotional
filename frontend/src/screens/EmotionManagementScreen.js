import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import theme from '../styles/theme';

// Componente de ícone de coração para Emoção
const HeartIcon = ({ color = '#666', size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </Svg>
);

// Componente de ícone de estrela para Desejo
const StarIcon = ({ color = '#666', size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </Svg>
);

// Ícone de voltar
const BackIcon = ({ color = theme.colors.textPrimary, size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
  </Svg>
);

const EmotionManagementScreen = ({ navigation }) => {
  const [tipoEmocao, setTipoEmocao] = useState('Emoção');
  const [nomeEmocao, setNomeEmocao] = useState('');
  const [observacao, setObservacao] = useState('');
  const [gatilho, setGatilho] = useState('');

  const handleGravar = () => {
    const dadosEmocao = {
      tipoEmocao,
      nomeEmocao,
      observacao,
      gatilho,
      timestamp: new Date().toISOString()
    };
    
    console.log('Dados da emoção registrados:', dadosEmocao);
    Alert.alert(
      'Sucesso!', 
      'Emoção registrada com sucesso!',
      [
        {
          text: 'OK',
          onPress: () => {
            // Limpar formulário
            setTipoEmocao('Emoção');
            setNomeEmocao('');
            setObservacao('');
            setGatilho('');
          }
        }
      ]
    );
  };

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
        <Text style={styles.headerTitle}>Gestão da Emoção</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.pageTitle}>Cadastre sua Emoção!</Text>
          <Text style={styles.pageSubtitle}>
            Registre suas emoções para acompanhar seu bem-estar emocional
          </Text>
          
          <View style={styles.formContainer}>
            <Text style={styles.label}>Tipo:</Text>
            <View style={styles.radioContainer}>
              <TouchableOpacity 
                style={[styles.radioButton, tipoEmocao === 'Emoção' && styles.radioButtonSelected]}
                onPress={() => setTipoEmocao('Emoção')}
              >
                <HeartIcon 
                  color={tipoEmocao === 'Emoção' ? theme.colors.primary : theme.colors.textLight} 
                  size={24} 
                />
                <Text style={[styles.radioText, tipoEmocao === 'Emoção' && styles.radioTextSelected]}>Emoção</Text>
              </TouchableOpacity>
             
              <TouchableOpacity 
                style={[styles.radioButton, tipoEmocao === 'Desejo' && styles.radioButtonSelected]}
                onPress={() => setTipoEmocao('Desejo')}
              >
                <StarIcon 
                  color={tipoEmocao === 'Desejo' ? theme.colors.primary : theme.colors.textLight} 
                  size={24} 
                />
                <Text style={[styles.radioText, tipoEmocao === 'Desejo' && styles.radioTextSelected]}>Desejo</Text>
              </TouchableOpacity>
            </View>
            
            <Text style={styles.label}>Nome:</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o nome da emoção"
              placeholderTextColor={theme.colors.textLight}
              value={nomeEmocao}
              onChangeText={setNomeEmocao}
            />
            
            <Text style={styles.label}>Detalhes:</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={observacao}
              onChangeText={setObservacao}
              placeholder="Digite os detalhes"
              placeholderTextColor={theme.colors.textLight}
              multiline={true}
              numberOfLines={4}
              textAlignVertical="top"
            />
            
            <Text style={styles.label}>Ocorreu algo que te fez sentir o que está registrando?</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={gatilho}
              onChangeText={setGatilho}
              placeholder="Descreva o que aconteceu..."
              placeholderTextColor={theme.colors.textLight}
              multiline={true}
              numberOfLines={4}
              textAlignVertical="top"
            />
            
            <TouchableOpacity style={styles.button} onPress={handleGravar}>
              <Text style={styles.buttonText}>Gravar</Text>
            </TouchableOpacity>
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
    width: 40, // Para balancear o botão de voltar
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
  formContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.medium,
  },
  label: {
    ...theme.typography.styles.body,
    fontWeight: theme.typography.weights.semibold,
    marginBottom: theme.spacing.sm,
    color: theme.colors.textPrimary,
  },
  radioContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 2,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    minWidth: 130,
    justifyContent: 'center',
    gap: theme.spacing.sm,
  },
  radioButtonSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: `${theme.colors.primary}10`,
  },
  radioText: {
    ...theme.typography.styles.body,
    color: theme.colors.textSecondary,
  },
  radioTextSelected: {
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.semibold,
  },
  input: {
    ...theme.components.input,
    marginBottom: theme.spacing.lg,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  button: {
    ...theme.components.button.primary,
    alignItems: 'center',
    marginTop: theme.spacing.md,
  },
  buttonText: {
    color: theme.colors.surface,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
  },
});

export default EmotionManagementScreen;