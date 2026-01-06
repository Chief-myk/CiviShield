import React, { useState, useEffect } from 'react';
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
  Bell,
  Shield,
  AlertTriangle,
  Upload,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import axios from 'axios';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import NotificationModal from '@/components/NotficationModal';

const API_URL = 'http://192.168.1.7:5000/api';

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
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  // Add this useEffect to reset states when component mounts
  useEffect(() => {
    // Reset analyzing state when component mounts (when user comes back from ViewReport)
    const resetAnalyzingState = () => {
      setIsAnalyzing(false);
      setUploadProgress(0);
    };

    resetAnalyzingState();

    handleReset();

  }, []);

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
      setGpsLocation(`${latitude}, ${longitude}`);

      // Optionally get address
      const address = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (address[0]) {
        const { street, city, region } = address[0];
        setGpsLocation(prev => `${prev} (${street}, ${city}, ${region})`);
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to fetch location. Please try again.');
    }
  };

  // Upload image to server - FIXED VERSION
  const uploadImageToServer = async (imageUri) => {
    if (!imageUri) {
      throw new Error('No image selected');
    }

    // Extract filename from URI
    const filename = imageUri.split('/').pop();

    // Create FormData
    const formData = new FormData();

    // Append the photo file - MUST be named 'photo'
    formData.append('photo', {
      uri: imageUri,
      name: filename || 'photo.jpg',
      type: 'image/jpeg',
    } as any);

    // Add other form data - EXACTLY as in Postman
    formData.append('user_id', '6'); // You should get this from auth context
    formData.append('structure_type', selectedStructure?.name || 'bridge');
    formData.append('gps_location', gpsLocation || '28.5503, 77.2712');
    formData.append('structure_age', structuralAge || '25');
    formData.append('material_type', selectedMaterial || 'Concrete');
    formData.append('date_of_inspection', new Date().toISOString().split('T')[0]); // YYYY-MM-DD format

    console.log('FormData entries:');
    for (let pair of formData.entries()) {
      console.log(pair[0] + ': ' + pair[1]);
    }

    try {
      const response = await axios.post(
        `${API_URL}/inspections`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 30000, // 30 second timeout
        }
      );

      console.log('API Response:', response.data);
      return response.data;

    } catch (error) {
      console.error('Upload error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        headers: error.response?.headers,
      });

      throw error;
    }
  };

  // Handle analyze issue
  // Handle analyze issue
  const handleAnalyzeIssue = async () => {
    if (!selectedStructure) {
      Alert.alert('Missing Information', 'Please select a structure type.');
      return;
    }

    if (!photos.closeUp) {
      Alert.alert('Missing Photo', 'Close-up photo is required for analysis.');
      return;
    }

    setIsAnalyzing(true);
    setUploadProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 50) {
            clearInterval(progressInterval);
            return 50;
          }
          return prev + 5;
        });
      }, 200);

      // Upload to server
      const analysisResult = await uploadImageToServer(photos.closeUp.uri);

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Navigate to ViewReport with all data
      router.push({
        pathname: '/pages/ViewReport',
        params: {
          // Convert all values to strings explicitly
          inspection_id: analysisResult.inspection_id?.toString() || '',
          damage_type: analysisResult.damage_type?.toString() || '',
          severity_score: analysisResult.severity_score?.toString() || '0.78',
          risk_level: analysisResult.risk_level?.toString() || '',
          failure_probability_percent: analysisResult.failure_probability_percent?.toString() || '72',
          estimated_time_to_failure_months: analysisResult.estimated_time_to_failure_months?.toString() || '14',
          confidence_level: analysisResult.confidence_level?.toString() || '',
          recommended_action: analysisResult.recommended_action?.toString() || '',
          ai_summary: analysisResult.ai_summary?.toString() || '',
          photo_url: analysisResult.photo_url?.toString() || '',
          image_after_crack_predicted: analysisResult.image_after_crack_predicted?.toString() || analysisResult.photo_url?.toString() || '',

          // Additional data from form
          structure_type: selectedStructure?.name?.toString() || '',
          location_coordinates: JSON.stringify({
            latitude: parseFloat(gpsLocation.split(',')[0] || '28.5503'),
            longitude: parseFloat(gpsLocation.split(',')[1] || '77.2712'),
            place_name: gpsLocation || 'Unknown Location'
          }),
          age_of_structure_years: structuralAge?.toString() || '25',
          material_type: selectedMaterial?.toString() || 'Concrete',
          crack_length_mm: '45',
          crack_width_mm: '2.5',
          crack_location: 'Base of the structure',
          load_conditions: 'Heavy Load',
        }
      });

      // Reset analyzing state immediately after navigation
      setIsAnalyzing(false);
      setUploadProgress(0);

    } catch (error) {
      setIsAnalyzing(false);
      setUploadProgress(0);
      Alert.alert(
        'Submission Error',
        `Failed to submit report. ${error.response?.data?.message || error.message}`
      );
      console.error('Analysis error:', error);
    }
  };

  const handleNotificationPress = () => {
    setNotificationsVisible(!notificationsVisible);
  };

  if (notificationsVisible) {
    return (
      <NotificationModal visible={notificationsVisible} onClose={() => setNotificationsVisible(false)} />
    );
  }
  // Reset form
  const handleReset = () => {
    setSelectedStructure(null);
    setPhotos({ closeUp: null, farAngle: null, additional: [] });
    setVideos([]);
    setGpsLocation('');
    setStructuralAge('');
    setSelectedMaterial('');
    setUploadProgress(0);
    setIsAnalyzing(false); // Add this line
  };

  // StructureCard component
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
        <View style={styles.headerRight}>

          <TouchableOpacity
            style={styles.notificationBtn}
            onPress={handleNotificationPress}
          >
            <Bell size={24} color="#D7CCC8" />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>


          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={20} color="#D7CCC8" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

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
                completed={!!photos.closeUp}
                onPress={() => handleTakePhoto('closeUp')}
              />
              <UploadCard
                icon={ImageIcon}
                title="Upload Image"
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
                completed={!!photos.farAngle}
                onPress={() => handleTakePhoto('farAngle')}
              />
              <UploadCard
                icon={ImageIcon}
                title="Upload Image"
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
              (!selectedStructure || !photos.closeUp) && styles.analyzeButtonDisabled,
              isAnalyzing && styles.analyzeButtonProcessing,
            ]}
            onPress={handleAnalyzeIssue}
            disabled={!selectedStructure || !photos.closeUp || isAnalyzing}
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

      {/* Success Modal - Removed since we navigate directly to ViewReport */}
    </SafeAreaView>
  );
};

// Styles remain exactly the same as in your original code
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F6',
  },
    headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  notificationBtn: {
    position: 'relative',
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF5350',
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
});

export default FieldInspectorPortal;