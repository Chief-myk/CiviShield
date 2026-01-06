import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Animated,
  Easing,
  Alert,
  Dimensions
} from 'react-native'
import React, { useState, useEffect, useRef } from 'react'
import { MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
const { width, height } = Dimensions.get('window');

// API URL - replace with your actual backend URL
const API_URL = 'http://192.168.1.7:5000/api/auth'; 


export default function Auth() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(false); // false = signup, true = login
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  
  const [nameFocus, setNameFocus] = useState(false);
  const [emailFocus, setEmailFocus] = useState(false);
  const [passwordFocus, setPasswordFocus] = useState(false);
  const [confirmPasswordFocus, setConfirmPasswordFocus] = useState(false);

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      })
    ]).start();
    
    // Background glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.sin)
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.sin)
        })
      ])
    ).start();
  }, []);

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    // Role selection animation
    Animated.spring(buttonScale, {
      toValue: 0.95,
      tension: 150,
      friction: 3,
      useNativeDriver: true,
    }).start(() => {
      Animated.spring(buttonScale, {
        toValue: 1,
        tension: 150,
        friction: 3,
        useNativeDriver: true,
      }).start();
    });
  };

  // API Functions
  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password || !selectedRole) {
      Alert.alert('Incomplete Information', 'Please fill all fields and select a role');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      // Map 'civilian' role to 'viewer' for the API
      const apiUserType = selectedRole === 'civilian' ? 'viewer' : selectedRole;
      
      const response = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: name,
          email: email,
          password: password,
          user_type: apiUserType // This sends 'viewer' instead of 'civilian'
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Registration successful! Please login.');
        setIsLoginMode(true);
        setPassword('');
        setConfirmPassword('');
      } else {
        Alert.alert('Registration Failed', data.message || 'An error occurred');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please check your connection.');
      console.error('Signup error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password || !selectedRole) {
      Alert.alert('Incomplete Information', 'Please fill all fields and select a role');
      return;
    }

    setIsLoading(true);

    try {
      // Map 'civilian' role to 'viewer' for the API
      const apiUserType = selectedRole === 'civilian' ? 'viewer' : selectedRole;
      
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password,
          user_type: apiUserType // This sends 'viewer' instead of 'civilian'
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Login successful!');
        // Store user data (you can use AsyncStorage or context here)
        // Navigate based on role
        if (selectedRole === 'admin') {
          router.push('/(admin)');
        } else {
          router.push('/(civilian)'); // This stays 'civilian' for routing
        }
      } else {
        Alert.alert('Login Failed', data.message || 'Invalid credentials');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please check your connection.');
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Please enter your email address');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert(
          'Reset Link Sent',
          'If an account exists with this email, you will receive a password reset link.'
        );
        setForgotPasswordMode(false);
      } else {
        Alert.alert('Error', data.message || 'Failed to send reset link');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please check your connection.');
      console.error('Forgot password error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = () => {
    if (forgotPasswordMode) {
      handleForgotPassword();
    } else if (isLoginMode) {
      handleLogin();
    } else {
      handleSignup();
    }
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setForgotPasswordMode(false);
    // Reset form
    setPassword('');
    setConfirmPassword('');
  };

  const glowInterpolate = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0px', '15px']
  });

  const renderFormHeader = () => {
    if (forgotPasswordMode) {
      return (
        <View style={styles.formHeader}>
          <MaterialCommunityIcons name="lock-reset" size={28} color="#D4AF37" />
          <Text style={styles.formTitle}>Reset Password</Text>
          <Text style={styles.formSubtitle}>Enter your email to receive a reset link</Text>
        </View>
      );
    }
    
    return (
      <View style={styles.formHeader}>
        <MaterialCommunityIcons 
          name={isLoginMode ? "login" : "shield-check"} 
          size={28} 
          color="#D4AF37" 
        />
        <Text style={styles.formTitle}>
          {isLoginMode ? 'Welcome Back' : 'Begin Your Journey'}
        </Text>
        <Text style={styles.formSubtitle}>
          {isLoginMode ? 'Secure infrastructure awaits' : 'Secure infrastructure starts with you'}
        </Text>
      </View>
    );
  };

  const renderPasswordFields = () => {
    if (forgotPasswordMode) return null;
    
    return (
      <>
        {/* Password Input */}
        <View style={styles.inputContainer}>
          <Ionicons 
            name="lock-closed-outline" 
            size={20} 
            color={passwordFocus ? '#D4AF37' : '#8B7355'} 
            style={styles.inputIcon}
          />
          <TextInput
            style={[styles.input, passwordFocus && styles.inputFocused]}
            placeholder="Password"
            placeholderTextColor="#8B7355"
            value={password}
            onChangeText={setPassword}
            onFocus={() => setPasswordFocus(true)}
            onBlur={() => setPasswordFocus(false)}
            secureTextEntry
            autoCapitalize="none"
          />
          {passwordFocus && (
            <Animated.View style={[styles.inputGlow, { opacity: glowAnim }]} />
          )}
        </View>

        {/* Confirm Password Input (only for signup) */}
        {!isLoginMode && !forgotPasswordMode && (
          <View style={styles.inputContainer}>
            <Ionicons 
              name="lock-closed-outline" 
              size={20} 
              color={confirmPasswordFocus ? '#D4AF37' : '#8B7355'} 
              style={styles.inputIcon}
            />
            <TextInput
              style={[styles.input, confirmPasswordFocus && styles.inputFocused]}
              placeholder="Confirm Password"
              placeholderTextColor="#8B7355"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              onFocus={() => setConfirmPasswordFocus(true)}
              onBlur={() => setConfirmPasswordFocus(false)}
              secureTextEntry
              autoCapitalize="none"
            />
            {confirmPasswordFocus && (
              <Animated.View style={[styles.inputGlow, { opacity: glowAnim }]} />
            )}
          </View>
        )}
      </>
    );
  };

  const renderRoleSelection = () => {
    if (forgotPasswordMode) return null;
    
    return (
      <View style={styles.roleSection}>
        <Text style={styles.roleTitle}>Select Your Role</Text>
        <Text style={styles.roleHint}>Choose how you'll interact with the platform</Text>
        
        <View style={styles.roleContainer}>
          {/* Admin Role */}
          <TouchableOpacity
            style={[
              styles.roleCard,
              selectedRole === 'admin' && styles.roleCardSelected,
              selectedRole === 'admin' && styles.roleCardAdmin
            ]}
            onPress={() => handleRoleSelect('admin')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={selectedRole === 'admin' 
                ? ['#D4AF37', '#B8860B'] 
                : ['rgba(212, 175, 55, 0.1)', 'rgba(139, 115, 85, 0.05)']}
              style={styles.roleIconGradient}
            >
              <FontAwesome5 
                name="shield-alt" 
                size={24} 
                color={selectedRole === 'admin' ? '#2D1F15' : '#D4AF37'} 
              />
            </LinearGradient>
            <View style={styles.roleTextContainer}>
              <Text style={[
                styles.roleName,
                selectedRole === 'admin' && styles.roleNameSelected
              ]}>
                Administrator
              </Text>
              <Text style={styles.roleDescription}>
                Analytics dashboard • Control panels • Infrastructure reports
              </Text>
            </View>
            {selectedRole === 'admin' && (
              <Ionicons name="checkmark-circle" size={24} color="#D4AF37" />
            )}
          </TouchableOpacity>

          {/* Civilian Role */}
          <TouchableOpacity
            style={[
              styles.roleCard,
              selectedRole === 'civilian' && styles.roleCardSelected,
              selectedRole === 'civilian' && styles.roleCardCivilian
            ]}
            onPress={() => handleRoleSelect('civilian')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={selectedRole === 'civilian'
                ? ['#D4AF37', '#B8860B']
                : ['rgba(212, 175, 55, 0.1)', 'rgba(139, 115, 85, 0.05)']}
              style={styles.roleIconGradient}
            >
              <FontAwesome5 
                name="city" 
                size={24} 
                color={selectedRole === 'civilian' ? '#2D1F15' : '#D4AF37'} 
              />
            </LinearGradient>
            <View style={styles.roleTextContainer}>
              <Text style={[
                styles.roleName,
                selectedRole === 'civilian' && styles.roleNameSelected
              ]}>
                Civilian
              </Text>
              <Text style={styles.roleDescription}>
                Report issues • View safety status • Receive alerts
              </Text>
            </View>
            {selectedRole === 'civilian' && (
              <Ionicons name="checkmark-circle" size={24} color="#D4AF37" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderModeToggle = () => {
    if (forgotPasswordMode) {
      return (
        <TouchableOpacity 
          style={styles.modeToggleButton}
          onPress={() => setForgotPasswordMode(false)}
        >
          <Text style={styles.modeToggleText}>
            Back to {isLoginMode ? 'Login' : 'Signup'}
          </Text>
        </TouchableOpacity>
      );
    }
    
    return (
      <>
        <TouchableOpacity 
          style={styles.modeToggleButton}
          onPress={toggleMode}
        >
          <Text style={styles.modeToggleText}>
            {isLoginMode ? "Don't have an account? Sign up" : "Already have an account? Log in"}
          </Text>
        </TouchableOpacity>
        
        {isLoginMode && (
          <TouchableOpacity 
            style={styles.forgotPasswordButton}
            onPress={() => setForgotPasswordMode(true)}
          >
            <Text style={styles.forgotPasswordText}>
              Forgot Password?
            </Text>
          </TouchableOpacity>
        )}
      </>
    );
  };

  const getSubmitButtonText = () => {
    if (forgotPasswordMode) return 'Send Reset Link';
    if (isLoginMode) return 'Login to Dashboard';
    return 'Create Account & Continue';
  };

  return (
    <ScrollView style={styles.container}>
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=800' }}
        style={styles.backgroundImage}
        resizeMode='cover'
        blurRadius={3}
      >
        {/* Overlay gradient */}
        <LinearGradient
          colors={['rgba(45, 31, 21, 0.85)', 'rgba(88, 57, 39, 0.8)']}
          style={styles.overlay}
        />
        
        {/* AI Grid Background */}
        <View style={styles.gridContainer}>
          {[...Array(20)].map((_, i) => (
            <View key={i} style={[styles.gridLine, styles.gridLineHorizontal, { top: `${(i * 5)}%` }]} />
          ))}
          {[...Array(20)].map((_, i) => (
            <View key={i} style={[styles.gridLine, styles.gridLineVertical, { left: `${(i * 5)}%` }]} />
          ))}
        </View>
        
        {/* Infrastructure Silhouettes */}
        <View style={styles.silhouettesContainer}>
          <View style={styles.bridgeSilhouette} />
          <View style={styles.pillarSilhouette1} />
          <View style={styles.pillarSilhouette2} />
          <View style={styles.pillarSilhouette3} />
        </View>
        
        <Animated.View
          style={[
            styles.scrollContent,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* App Logo/Title */}
            <View style={styles.header}>
              <Animated.View style={[styles.titleGlow, { shadowRadius: glowInterpolate }]}>
                <Text style={styles.appTitle}>Civi Shield</Text>
              </Animated.View>
              {/* <Text style={styles.appSubtitle}>AI Infrastructure Safety Platform</Text> */}
              <View style={styles.titleDivider} />
            </View>

            {/* Form Card */}
            <Animated.View style={styles.formCard}>
              {renderFormHeader()}

              {/* Name Input (not shown in login or forgot password modes) */}
              {(!isLoginMode && !forgotPasswordMode) && (
                <View style={styles.inputContainer}>
                  <Ionicons 
                    name="person-outline" 
                    size={20} 
                    color={nameFocus ? '#D4AF37' : '#8B7355'} 
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={[styles.input, nameFocus && styles.inputFocused]}
                    placeholder="Full Name"
                    placeholderTextColor="#8B7355"
                    value={name}
                    onChangeText={setName}
                    onFocus={() => setNameFocus(true)}
                    onBlur={() => setNameFocus(false)}
                    autoCapitalize="words"
                  />
                  {nameFocus && (
                    <Animated.View style={[styles.inputGlow, { opacity: glowAnim }]} />
                  )}
                </View>
              )}

              {/* Email Input */}
              <View style={styles.inputContainer}>
                <Ionicons 
                  name="mail-outline" 
                  size={20} 
                  color={emailFocus ? '#D4AF37' : '#8B7355'} 
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.input, emailFocus && styles.inputFocused]}
                  placeholder="Email Address"
                  placeholderTextColor="#8B7355"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setEmailFocus(true)}
                  onBlur={() => setEmailFocus(false)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {emailFocus && (
                  <Animated.View style={[styles.inputGlow, { opacity: glowAnim }]} />
                )}
              </View>

              {renderPasswordFields()}
              {renderRoleSelection()}

              {/* Mode Toggle Buttons */}
              <View style={styles.modeToggleContainer}>
                {renderModeToggle()}
              </View>

              {/* Submit Button */}
              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <TouchableOpacity
                  style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
                  onPress={handleSubmit}
                  disabled={isLoading}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={['#D4AF37', '#B8860B', '#8B7355']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buttonGradient}
                  >
                    {isLoading ? (
                      <Ionicons name="sync" size={24} color="#2D1F15" style={styles.loadingIcon} />
                    ) : (
                      <>
                        <Text style={styles.submitButtonText}>{getSubmitButtonText()}</Text>
                        <Ionicons name="arrow-forward" size={20} color="#2D1F15" />
                      </>
                    )}
                  </LinearGradient>
                  <Animated.View 
                    style={[
                      styles.buttonGlow,
                      { 
                        opacity: glowAnim,
                        transform: [{ scale: glowAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.2]
                        })}]
                      }
                    ]} 
                  />
                </TouchableOpacity>
              </Animated.View>

              {/* Terms (only shown for signup) */}
              {!isLoginMode && !forgotPasswordMode && (
                <Text style={styles.termsText}>
                  By creating an account, you agree to our{' '}
                  <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
                  <Text style={styles.termsLink}>Privacy Policy</Text>
                </Text>
              )}
            </Animated.View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Powered by Advanced AI Infrastructure Monitoring</Text>
              <View style={styles.techBadges}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>AI-Powered</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Real-time</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Secure</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </ImageBackground>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2D1F15',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  gridContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.05,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: '#D4AF37',
  },
  gridLineHorizontal: {
    width: '100%',
    height: 1,
  },
  gridLineVertical: {
    height: '100%',
    width: 1,
  },
  silhouettesContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
  },
  bridgeSilhouette: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    borderTopWidth: 2,
    borderTopColor: '#D4AF37',
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
  },
  pillarSilhouette1: {
    position: 'absolute',
    bottom: 0,
    left: '25%',
    width: 20,
    height: 200,
    backgroundColor: '#D4AF37',
    opacity: 0.1,
  },
  pillarSilhouette2: {
    position: 'absolute',
    bottom: 0,
    left: '50%',
    width: 20,
    height: 150,
    backgroundColor: '#D4AF37',
    opacity: 0.1,
  },
  pillarSilhouette3: {
    position: 'absolute',
    bottom: 0,
    left: '75%',
    width: 20,
    height: 180,
    backgroundColor: '#D4AF37',
    opacity: 0.1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 10,
    paddingTop: 30,
    paddingBottom: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  titleGlow: {
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
  },
  appTitle: {
    fontSize: 42,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
    textShadowColor: 'rgba(212, 175, 55, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
    marginBottom: 8,
  },
  appSubtitle: {
    fontSize: 14,
    color: '#8B7355',
    letterSpacing: 3,
    fontWeight: '500',
    marginBottom: 16,
  },
  titleDivider: {
    width: 60,
    height: 3,
    backgroundColor: '#D4AF37',
    borderRadius: 2,
  },
  formCard: {
    backgroundColor: 'rgba(45, 31, 21, 0.9)',
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 40,
    elevation: 10,
    marginBottom: 30,
    backdropFilter: 'blur(10px)',
  },
  formHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 12,
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 14,
    color: '#8B7355',
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    top: 17,
    zIndex: 1,
  },
  input: {
    backgroundColor: 'rgba(26, 17, 12, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(139, 115, 85, 0.3)',
    borderRadius: 16,
    paddingHorizontal: 52,
    paddingVertical: 18,
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  inputFocused: {
    borderColor: '#D4AF37',
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
  },
  inputGlow: {
    ...StyleSheet.absoluteFillObject,
    // backgroundColor: '#D4AF37',
    borderRadius: 16,
    opacity: 0.1,
    zIndex: -1,
  },
  roleSection: {
    marginTop: 8,
    marginBottom: 32,
  },
  roleTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  roleHint: {
    fontSize: 13,
    color: '#8B7355',
    marginBottom: 20,
  },
  roleContainer: {
    gap: 16,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 17, 12, 0.8)',
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(139, 115, 85, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  roleCardSelected: {
    borderColor: '#D4AF37',
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  roleCardAdmin: {
    borderLeftWidth: 4,
    borderLeftColor: '#D4AF37',
  },
  roleCardCivilian: {
    borderLeftWidth: 4,
    borderLeftColor: '#B8860B',
  },
  roleIconGradient: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  roleTextContainer: {
    flex: 1,
  },
  roleName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  roleNameSelected: {
    color: '#D4AF37',
  },
  roleDescription: {
    fontSize: 12,
    color: '#8B7355',
    lineHeight: 16,
  },
  modeToggleContainer: {
    marginBottom: 24,
  },
  modeToggleButton: {
    alignItems: 'center',
    padding: 12,
  },
  modeToggleText: {
    color: '#D4AF37',
    fontSize: 14,
    fontWeight: '600',
  },
  forgotPasswordButton: {
    alignItems: 'center',
    padding: 8,
  },
  forgotPasswordText: {
    color: '#8B7355',
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  submitButton: {
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 24,
    position: 'relative',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  buttonGradient: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },
  buttonGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#D4AF37',
    borderRadius: 18,
    zIndex: -1,
  },
  submitButtonText: {
    color: '#2D1F15',
    fontSize: 18,
    fontWeight: '700',
    marginRight: 12,
  },
  loadingIcon: {
    transform: [{ rotate: '0deg' }],
    animation: 'spin 1s linear infinite',
  },
  termsText: {
    fontSize: 12,
    color: '#8B7355',
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    color: '#D4AF37',
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#8B7355',
    marginBottom: 16,
    textAlign: 'center',
  },
  techBadges: {
    flexDirection: 'row',
    gap: 12,
  },
  badge: {
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
  },
  badgeText: {
    color: '#D4AF37',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
  },
});