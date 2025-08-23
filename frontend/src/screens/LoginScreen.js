import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Dimensions,
  Image,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';

const { width, height } = Dimensions.get('window');

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const { login, register, isLoading, error, clearError } = useAuth();

  const handleSubmit = async () => {
    if (!email || !password || (isRegisterMode && !name)) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    clearError();

    let result;
    if (isRegisterMode) {
      result = await register(name, email, password);
    } else {
      result = await login(email, password);
    }

    if (!result.success) {
      Alert.alert('Erro', result.error);
    }
  };

  const handleLoginPress = () => {
    setIsRegisterMode(false);
    setShowForm(true);
    clearError();
    setName('');
    setEmail('');
    setPassword('');
  };

  const handleSignUpPress = () => {
    setIsRegisterMode(true);
    setShowForm(true);
    clearError();
    setName('');
    setEmail('');
    setPassword('');
  };

  const handleBackPress = () => {
    setShowForm(false);
    setIsRegisterMode(false);
    clearError();
    setName('');
    setEmail('');
    setPassword('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.content}>
          {/* Header com logo */}
          <View style={styles.header}>
            <Text style={styles.studioText}>Studio Triangulo</Text>
            <Image 
              source={require('../../assets/logo_login.png')} 
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.title}>Emotional</Text>
          </View>

          {/* Botões principais quando não está em modo de formulário */}
          {!showForm && (
            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.loginButton}
                onPress={handleLoginPress}
              >
                <Text style={styles.loginButtonText}>Login</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.signUpButton}
                onPress={handleSignUpPress}
              >
                <Text style={styles.signUpButtonText}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Formulário quando em modo de registro ou login */}
          {showForm && (
            <View style={styles.form}>
              {isRegisterMode && (
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Nome completo"
                    placeholderTextColor="rgba(255,255,255,0.7)"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                    autoCorrect={false}
                  />
                </View>
              )}

              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="E-mail"
                  placeholderTextColor="rgba(255,255,255,0.7)"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Senha"
                  placeholderTextColor="rgba(255,255,255,0.7)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                />
              </View>

              {error && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <TouchableOpacity 
                style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
                onPress={handleSubmit}
                disabled={isLoading}
              >
                <Text style={styles.submitButtonText}>
                  {isLoading 
                    ? (isRegisterMode ? 'Criando conta...' : 'Entrando...') 
                    : (isRegisterMode ? 'Criar Conta' : 'Entrar')
                  }
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.backButton}
                onPress={handleBackPress}
              >
                <Text style={styles.backButtonText}>Voltar</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>www.reallygreatsite.com</Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#7ECECA', // Cor turquesa do fundo
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    flex: 1,
    justifyContent: 'center',
  },
  studioText: {
    fontSize: 11,
    color: '#2E5266',
    fontWeight: '500',
    marginBottom: 20,
    textAlign: 'center',
  },
  logo: {
    width: width * 0.6, // 60% da largura da tela
    height: width * 0.6, // Mantém proporção quadrada
    marginVertical: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E5266',
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 28,
    paddingHorizontal: 20,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  loginButton: {
    backgroundColor: '#7ECECA',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    paddingVertical: 11,
    borderRadius: 25,
    marginBottom: 11,
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  signUpButton: {
    backgroundColor: '#2E5266',
    paddingVertical: 11,
    borderRadius: 25,
    alignItems: 'center',
  },
  signUpButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  form: {
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  inputContainer: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 16,
    color: '#FFFFFF',
  },
  submitButton: {
    backgroundColor: '#2E5266',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  backButton: {
    alignItems: 'center',
    marginTop: 16,
  },
  backButtonText: {
    color: '#2E5266',
    fontSize: 16,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#2E5266',
    fontWeight: '400',
  },
  errorContainer: {
    backgroundColor: 'rgba(231, 76, 60, 0.9)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default LoginScreen;