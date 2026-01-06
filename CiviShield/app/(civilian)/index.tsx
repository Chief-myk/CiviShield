import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { 
  LogOut, 
  Camera, 
  Image as ImageIcon, 
  Video, 
  MapPin, 
  Navigation,
  Calendar,
  Hammer,
  CheckCircle,
  ChevronDown,
  Shield,
  AlertTriangle,
  Upload,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import axios from 'axios';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const FieldInspectorPortal = () => {
  // Structure types
  const structureTypes = [
    { id: 'road', name: 'Road', icon: <MaterialCommunityIcons name="road" size={24} color="#8B7355" />, color: '#bfd819ff' },
    { id: 'bridge', name: 'Bridge', icon: <MaterialCommunityIcons name="bridge" size={24} color="#5D4037" />, color: '#bfd819ff' },
    { id: 'railway', name: 'Railway Track', icon: <MaterialCommunityIcons name="train-variant" size={24} color="#795548" />, color: '#bfd819ff' },
    { id: 'building', name: 'Building', icon: <MaterialCommunityIcons name="home" size={24} color="#6D4C41" />, color: '#bfd819ff' },
  ];

  // Material types
  const materialTypes = [
    'Concrete',
    'Steel',
    'Brick',
    'Wood',
    'Composite',
    'Unknown',
  ];

  // State management
  const [selectedStructure, setSelectedStructure] = useState(null);
  const [photos, setPhotos] = useState({
    closeUp: null,
    farAngle: null,
    additional: [],
  });
  const [videos, setVideos] = useState([]);
  const [gpsLocation, setGpsLocation] = useState('');
  const [structuralAge, setStructuralAge] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [showMaterialDropdown, setShowMaterialDropdown] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Handle logout
  const handleLogout = () => {
    router.replace('/(auth)/auth');
  };

  // Handle structure selection
  const handleStructureSelect = (structure) => {
    setSelectedStructure(structure);
  };

  // Handle photo upload
  const handleTakePhoto = async (type) => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    
    if (!permission.granted) {
      Alert.alert(
        'Permission Required',
        'Camera permission is needed to take photos for analysis.',
        [{ text: 'OK' }]
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled) {
      if (type === 'closeUp') {
        setPhotos({ ...photos, closeUp: result.assets[0] });
      } else if (type === 'farAngle') {
        setPhotos({ ...photos, farAngle: result.assets[0] });
      }
    }
  };

  // Handle gallery image upload
  const handleUploadImage = async (type) => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permission.granted) {
      Alert.alert(
        'Permission Required',
        'Gallery permission is needed to upload photos.',
        [{ text: 'OK' }]
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled) {
      if (type === 'closeUp') {
        setPhotos({ ...photos, closeUp: result.assets[0] });
      } else if (type === 'farAngle') {
        setPhotos({ ...photos, farAngle: result.assets[0] });
      }
    }
  };

  // Handle video upload
  const handleUploadVideo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permission.granted) {
      Alert.alert(
        'Permission Required',
        'Gallery permission is needed to upload videos.',
        [{ text: 'OK' }]
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setVideos([...videos, result.assets[0]]);
    }
  };

  // Get current location
  const handleGetCurrentLocation = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    
    if (!permission.granted) {
      Alert.alert(
        'Location Permission',
        'Location permission is needed to get your current position.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      setGpsLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
      
      // Optionally get address
      const address = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (address[0]) {
        const { street, city, region } = address[0];
        setGpsLocation(prev => `${prev}\n${street}, ${city}, ${region}`);
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to fetch location. Please try again.');
    }
  };


// Add this function and call it in handleAnalyzeIssue:
const submitReport = async () => {
  const reportData = {
    structureType: selectedStructure,
    photos: {
      closeUp: photos.closeUp?.base64,
      farAngle: photos.farAngle?.base64,
      additional: photos.additional.map(p => p.base64)
    },
    videos: videos.map(v => v.uri),
    gpsLocation,
    structuralAge,
    materialType: selectedMaterial,
    timestamp: new Date().toISOString()
  };

  try {
    // const response = await axios.post('https://api.civishield.ai/submit-report', reportData, {
    //   headers: {
    //     'Content-Type': 'application/json',
    //   }
    // });
    // return response.data;
    console.log('Report submitted:', reportData);
  } catch (error) {
    console.error('Error submitting report:', error);
    throw error;
  }
};

// In handleAnalyzeIssue, after validation:
const handleAnalyzeIssue = async () => {
  if (!selectedStructure) {
    Alert.alert('Missing Information', 'Please select a structure type.');
    return;
  }

  if (!photos.closeUp || !photos.farAngle) {
    Alert.alert('Missing Photos', 'Both close-up and far-angle photos are required for accurate analysis.');
    return;
  }

  setIsAnalyzing(true);
  setUploadProgress(0);

  try {
    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 70) {
          clearInterval(progressInterval);
          return 70;
        }
        return prev + 10;
      });
    }, 200);

    // Submit report to server
    await submitReport();
    
    clearInterval(progressInterval);
    setUploadProgress(100);
    
    setTimeout(() => {
      setIsAnalyzing(false);
      setShowSuccessModal(true);
    }, 500);
    
  } catch (error) {
    setIsAnalyzing(false);
    Alert.alert('Submission Error', 'Failed to submit report. Please try again.');
  }
};
  // Reset form
  const handleReset = () => {
    setSelectedStructure(null);
    setPhotos({ closeUp: null, farAngle: null, additional: [] });
    setVideos([]);
    setGpsLocation('');
    setStructuralAge('');
    setSelectedMaterial('');
    setUploadProgress(0);
  };

// Replace the StructureCard component with this:
const StructureCard = ({ structure, selected, onPress }) => (
  <TouchableOpacity
    style={[
      styles.structureCard,
      selected?.id === structure.id && styles.structureCardSelected,
    ]}
    onPress={() => onPress(structure)}
    activeOpacity={0.8}
  >
    <View style={[
      styles.structureIconContainer,
      { backgroundColor: selected?.id === structure.id ? structure.color : '#F5F5F6' }
    ]}>
      {structure.icon}
    </View>
    <Text style={[
      styles.structureName,
      selected?.id === structure.id && styles.structureNameSelected
    ]}>
      {structure.name}
    </Text>
    {selected?.id === structure.id && (
      <View style={styles.selectedIndicator}>
        <CheckCircle size={16} color="#2E7D32" />
      </View>
    )}
  </TouchableOpacity>
);

  // Upload Card Component
  const UploadCard = ({ icon: Icon, title, subtitle, onPress, completed }) => (
    <TouchableOpacity
      style={[styles.uploadCard, completed && styles.uploadCardCompleted]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.uploadIcon, completed && styles.uploadIconCompleted]}>
        <Icon size={24} color={completed ? '#2E7D32' : '#8B7355'} />
        {completed && (
          <View style={styles.completedBadge}>
            <CheckCircle size={12} color="#FFF" />
          </View>
        )}
      </View>
      <View style={styles.uploadInfo}>
        <Text style={styles.uploadTitle}>{title}</Text>
        {subtitle && <Text style={styles.uploadSubtitle}>{subtitle}</Text>}
      </View>
      {/* {!completed && <Upload size={20} color="#A1887F" />} */}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#3E2723" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.appTitleContainer}>
            <Shield size={28} color="#D7CCC8" />
            <View>
              <Text style={styles.appName}>CiviShield AI</Text>
              <Text style={styles.appSubtitle}>Field Inspector Portal</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color="#D7CCC8" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Intro Section */}
        <View style={styles.introSection}>
          <Text style={styles.introTitle}>Want to report an issue?</Text>
          <Text style={styles.introSubtitle}>
            Help us maintain infrastructure safety by reporting damages and cracks.
            Your contribution helps prevent accidents and save lives.
          </Text>
        </View>

        {/* Step 1: Select Structure Type */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepIndicator}>
              <Text style={styles.stepNumber}>1</Text>
            </View>
            <Text style={styles.sectionTitle}>Select Structure Type</Text>
          </View>
          
          <View style={styles.structureGrid}>
            {structureTypes.map((structure) => (
              <StructureCard
                key={structure.id}
                structure={structure}
                selected={selectedStructure}
                onPress={handleStructureSelect}
              />
            ))}
          </View>
        </View>

        {/* Step 2: Upload Media */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepIndicator}>
              <Text style={styles.stepNumber}>2</Text>
            </View>
            <Text style={styles.sectionTitle}>Upload Media</Text>
          </View>

          <Text style={styles.sectionDescription}>
            Required for AI analysis. Please provide both photo types for best results.
          </Text>

          {/* Close-up Photo */}
          <View style={styles.uploadSection}>
            <Text style={styles.uploadSectionTitle}>Close-up Photo</Text>
            <Text style={styles.uploadSectionSubtitle}>
              Show detailed crack/damage (required)
            </Text>
            <View style={styles.uploadGrid}>
              <UploadCard
                icon={Camera}
                title="Take Photo"
                // subtitle="Use camera"
                completed={!!photos.closeUp}
                onPress={() => handleTakePhoto('closeUp')}
              />
              <UploadCard
                icon={ImageIcon}
                title="Upload Image"
                // subtitle="From gallery"
                completed={!!photos.closeUp}
                onPress={() => handleUploadImage('closeUp')}
              />
            </View>
            {photos.closeUp && (
              <View style={styles.uploadPreview}>
                <ImageIcon size={16} color="#2E7D32" />
                <Text style={styles.uploadPreviewText}>
                  Close-up photo uploaded ✓
                </Text>
              </View>
            )}
          </View>

          {/* Far-angle Photo */}
          <View style={styles.uploadSection}>
            <Text style={styles.uploadSectionTitle}>Far-angle Photo</Text>
            <Text style={styles.uploadSectionSubtitle}>
              Show full structure context (required)
            </Text>
            <View style={styles.uploadGrid}>
              <UploadCard
                icon={Camera}
                title="Take Photo"
                // subtitle="Use camera"
                completed={!!photos.farAngle}
                onPress={() => handleTakePhoto('farAngle')}
              />
              <UploadCard
                icon={ImageIcon}
                title="Upload Image"
                // subtitle="From gallery"
                completed={!!photos.farAngle}
                onPress={() => handleUploadImage('farAngle')}
              />
            </View>
            {photos.farAngle && (
              <View style={styles.uploadPreview}>
                <ImageIcon size={16} color="#2E7D32" />
                <Text style={styles.uploadPreviewText}>
                  Far-angle photo uploaded ✓
                </Text>
              </View>
            )}
          </View>

          {/* Video Upload (Optional) */}
          <View style={styles.uploadSection}>
            <Text style={styles.uploadSectionTitle}>Video (Optional)</Text>
            <Text style={styles.uploadSectionSubtitle}>
              For best analysis, capture from multiple angles
            </Text>
            <UploadCard
              icon={Video}
              title="Upload Video"
              subtitle="Max 60 seconds"
              completed={videos.length > 0}
              onPress={handleUploadVideo}
            />
            {videos.length > 0 && (
              <View style={styles.uploadPreview}>
                <Video size={16} color="#2E7D32" />
                <Text style={styles.uploadPreviewText}>
                  {videos.length} video(s) uploaded ✓
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Step 3: Optional Details */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepIndicator}>
              <Text style={styles.stepNumber}>3</Text>
            </View>
            <Text style={styles.sectionTitle}>Optional Details</Text>
          </View>

          <Text style={styles.sectionDescription}>
            Additional information helps our AI provide better recommendations.
          </Text>

          {/* GPS Location */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <MapPin size={16} color="#8B7355" /> GPS Location
            </Text>
            <View style={styles.locationContainer}>
              <TextInput
                style={styles.textInput}
                placeholder="Enter location or use current"
                value={gpsLocation}
                onChangeText={setGpsLocation}
                placeholderTextColor="#A1887F"
                multiline
              />
              <TouchableOpacity
                style={styles.locationButton}
                onPress={handleGetCurrentLocation}
              >
                <Navigation size={18} color="#FFF" />
                <Text style={styles.locationButtonText}>Current</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Structural Age */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <Calendar size={16} color="#8B7355" /> Structural Age (Years)
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter approximate age"
              value={structuralAge}
              onChangeText={setStructuralAge}
              placeholderTextColor="#A1887F"
              keyboardType="numeric"
            />
          </View>

          {/* Material Type */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <Hammer size={16} color="#8B7355" /> Material Type
            </Text>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setShowMaterialDropdown(!showMaterialDropdown)}
            >
              <Text style={selectedMaterial ? styles.dropdownText : styles.dropdownPlaceholder}>
                {selectedMaterial || 'Select material'}
              </Text>
              <ChevronDown size={20} color="#8B7355" />
            </TouchableOpacity>
            
            {showMaterialDropdown && (
              <View style={styles.dropdownList}>
                {materialTypes.map((material) => (
                  <TouchableOpacity
                    key={material}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setSelectedMaterial(material);
                      setShowMaterialDropdown(false);
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{material}</Text>
                    {selectedMaterial === material && (
                      <CheckCircle size={16} color="#2E7D32" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Progress Indicator (when analyzing) */}
        {isAnalyzing && (
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <ActivityIndicator size="small" color="#8B7355" />
              <Text style={styles.progressTitle}>Analyzing Issue</Text>
            </View>
            <View style={styles.progressBar}>
              <View 
                style={[styles.progressFill, { width: `${uploadProgress}%` }]} 
              />
            </View>
            <Text style={styles.progressText}>
              {uploadProgress}% complete
            </Text>
            <Text style={styles.progressSubtext}>
              AI is analyzing images and generating safety recommendations...
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.resetButton}
            onPress={handleReset}
            disabled={isAnalyzing}
          >
            <Text style={styles.resetButtonText}>Reset Form</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.analyzeButton,
              (!selectedStructure || !photos.closeUp || !photos.farAngle) && styles.analyzeButtonDisabled,
              isAnalyzing && styles.analyzeButtonProcessing,
            ]}
            onPress={handleAnalyzeIssue}
            disabled={!selectedStructure || !photos.closeUp || !photos.farAngle || isAnalyzing}
          >
            {isAnalyzing ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <AlertTriangle size={20} color="#FFF" />
                <Text style={styles.analyzeButtonText}>Analyze Issue</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Success Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showSuccessModal}
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.successIconContainer}>
              <CheckCircle size={64} color="#2E7D32" />
            </View>
            
            <Text style={styles.modalTitle}>Analysis Complete!</Text>
            
            <Text style={styles.modalMessage}>
              Your report has been submitted to CiviShield AI. Our system is now:
            </Text>
            
            <View style={styles.modalList}>
              <View style={styles.modalListItem}>
                <CheckCircle size={16} color="#2E7D32" />
                <Text style={styles.modalListItemText}>Processing images</Text>
              </View>
              <View style={styles.modalListItem}>
                <CheckCircle size={16} color="#2E7D32" />
                <Text style={styles.modalListItemText}>Assessing risk level</Text>
              </View>
              <View style={styles.modalListItem}>
                <CheckCircle size={16} color="#2E7D32" />
                <Text style={styles.modalListItemText}>Generating recommendations</Text>
              </View>
              <View style={styles.modalListItem}>
                <CheckCircle size={16} color="#2E7D32" />
                <Text style={styles.modalListItemText}>Notifying maintenance team</Text>
              </View>
            </View>
            
            <Text style={styles.modalNote}>
              You will receive a detailed report within 24 hours.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalSecondaryButton}
                onPress={() => {
                  setShowSuccessModal(false);
                  handleReset();
                }}
              >
                <Text style={styles.modalSecondaryButtonText}>Report Another Issue</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.modalPrimaryButton}
                onPress={() => {
                  setShowSuccessModal(false);
                  handleReset();
                  router.back();
                }}
              >
                <Text style={styles.modalPrimaryButtonText}>Return to Dashboard</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#3E2723',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#5D4037',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerLeft: {
    flex: 1,
  },
  appTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  appName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#D7CCC8',
    letterSpacing: 0.5,
  },
  appSubtitle: {
    fontSize: 13,
    color: '#A1887F',
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#5D4037',
  },
  logoutText: {
    color: '#D7CCC8',
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  introSection: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#8B7355',
  },
  introTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#3E2723',
    marginBottom: 8,
  },
  introSubtitle: {
    fontSize: 14,
    color: '#795548',
    lineHeight: 20,
  },
  section: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  stepIndicator: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#8B7355',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3E2723',
  },
  sectionDescription: {
    fontSize: 14,
    color: '#795548',
    marginBottom: 20,
    lineHeight: 20,
  },
  structureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  structureCard: {
    width: '48%',
    backgroundColor: '#F5F5F6',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  structureCardSelected: {
    backgroundColor: '#FFF',
    borderColor: '#8B7355',
    shadowColor: '#8B7355',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  structureIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  structureName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5D4037',
    textAlign: 'center',
  },
  structureNameSelected: {
    color: '#3E2723',
    fontWeight: '700',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  uploadSection: {
    marginBottom: 24,
  },
  uploadSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3E2723',
    marginBottom: 4,
  },
  uploadSectionSubtitle: {
    fontSize: 13,
    color: '#8B7355',
    marginBottom: 12,
  },
  uploadGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  uploadCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F6',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  uploadCardCompleted: {
    backgroundColor: '#E8F5E9',
    borderColor: '#2E7D32',
  },
  uploadIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    position: 'relative',
  },
  uploadIconCompleted: {
    backgroundColor: '#C8E6C9',
    borderColor: '#2E7D32',
  },
  completedBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#2E7D32',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadInfo: {
    flex: 1,
  },
  uploadTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3E2723',
    marginBottom: 2,
  },
  uploadSubtitle: {
    fontSize: 12,
    color: '#8B7355',
  },
  uploadPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    padding: 8,
    backgroundColor: '#E8F5E9',
    borderRadius: 6,
  },
  uploadPreviewText: {
    fontSize: 13,
    color: '#2E7D32',
    fontWeight: '500',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5D4037',
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#F5F5F6',
    borderRadius: 8,
    padding: 14,
    fontSize: 15,
    color: '#3E2723',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#8B7355',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
  },
  locationButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F6',
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dropdownText: {
    fontSize: 15,
    color: '#3E2723',
    fontWeight: '500',
  },
  dropdownPlaceholder: {
    fontSize: 15,
    color: '#A1887F',
  },
  dropdownList: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F6',
  },
  dropdownItemText: {
    fontSize: 15,
    color: '#3E2723',
  },
  progressSection: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3E2723',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#F5F5F6',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#8B7355',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5D4037',
    textAlign: 'center',
    marginBottom: 4,
  },
  progressSubtext: {
    fontSize: 13,
    color: '#8B7355',
    textAlign: 'center',
    lineHeight: 18,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 40,
  },
  resetButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 8,
    backgroundColor: '#F5F5F6',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#795548',
  },
  analyzeButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 8,
    backgroundColor: '#8B7355',
    shadowColor: '#8B7355',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  analyzeButtonDisabled: {
    opacity: 0.5,
    shadowOpacity: 0.1,
  },
  analyzeButtonProcessing: {
    backgroundColor: '#6D4C41',
  },
  analyzeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  bottomSpacer: {
    height: 40,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  successIconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#3E2723',
    textAlign: 'center',
    marginBottom: 12,
  },
  modalMessage: {
    fontSize: 15,
    color: '#795548',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  modalList: {
    marginBottom: 20,
  },
  modalListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  modalListItemText: {
    fontSize: 14,
    color: '#5D4037',
    flex: 1,
  },
  modalNote: {
    fontSize: 13,
    color: '#8B7355',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalSecondaryButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#F5F5F6',
    borderWidth: 1,
    paddingHorizontal: 12,
    borderColor: '#E0E0E0',
  },
  modalSecondaryButtonText: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
    color: '#795548',
  },
  modalPrimaryButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#8B7355',
  },
  modalPrimaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
     textAlign: 'center',
    color: '#FFF',
  },
});

export default FieldInspectorPortal;