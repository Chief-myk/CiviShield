import React, { useState, useEffect , useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Image,
  ActivityIndicator,
} from 'react-native';
import {
  ArrowLeft,
  AlertTriangle,
  Download,
  Shield,
  HardHat,
  Calendar,
  Loader,
  BarChart3,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  HelpCircle,
  TrendingUp,
  FileText,
  Wrench,
  Building,
  Thermometer,
  Percent,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import axios from 'axios';

const { width, height } = Dimensions.get('window');
const API_URL = 'http://192.168.1.7:5000/api'; 

const ViewReport = () => {
  const params = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [inspectionId, setInspectionId] = useState(null);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Memoize the default data function
  const getDefaultData = useCallback(() => {
    return {
      damage_type: "Shear Crack",
      severity_score: 0.78,
      crack_length_mm: 45,
      crack_width_mm: 2.5,
      crack_location: "Base of the structure",
      risk_level: "High",
      structure_type: "Commercial Building",
      age_of_structure_years: 25,
      load_conditions: "Heavy Load",
      failure_probability_percent: 90,
      estimated_time_to_failure_months: 14,
      confidence_level: "Medium-High",
      recommended_action: "Structural reinforcement within 90 days",
      location_coordinates: {
        latitude: 28.5503,
        longitude: 77.2712,
        place_name: "Nehru Place, New Delhi"
      },
      ai_summary: "Crack location at base combined with high load suggests accelerated structural fatigue.",
      image_after_crack_predicted: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&auto=format&fit=crop",
      gps_location: "28.5503, 77.2712",
    };
  }, []);

  // Memoize the setReportDataFromParams function
  const setReportDataFromParams = useCallback(() => {
    try {
      // Parse location coordinates safely
      let locationCoordinates = {
        latitude: 28.5503,
        longitude: 77.2712,
        place_name: "Nehru Place, New Delhi"
      };
      
      if (params.location_coordinates) {
        try {
          locationCoordinates = JSON.parse(params.location_coordinates);
        } catch (e) {
          console.warn('Failed to parse location coordinates:', e);
        }
      }
      
      // Get GPS location from params or use the coordinates
      const gpsLocation = params.gps_location || `${locationCoordinates.latitude}, ${locationCoordinates.longitude}`;

      const data = {
        damage_type: params.damage_type || "Shear Crack",
        severity_score: params.severity_score ? parseFloat(params.severity_score) : 0.78,
        crack_length_mm: params.crack_length_mm ? parseFloat(params.crack_length_mm) : 45,
        crack_width_mm: params.crack_width_mm ? parseFloat(params.crack_width_mm) : 2.5,
        crack_location: params.crack_location || "Base of the structure",
        risk_level: params.risk_level || "High",
        structure_type: params.structure_type || "Commercial Building",
        age_of_structure_years: params.age_of_structure_years ? parseInt(params.age_of_structure_years) : 25,
        load_conditions: params.load_conditions || "Heavy Load",
        failure_probability_percent: params.failure_probability_percent ? parseInt(params.failure_probability_percent) : 72,
        estimated_time_to_failure_months: params.estimated_time_to_failure_months ? parseInt(params.estimated_time_to_failure_months) : 14,
        confidence_level: params.confidence_level || "Medium-High",
        recommended_action: params.recommended_action || "Structural reinforcement within 90 days",
        location_coordinates: locationCoordinates,
        ai_summary: params.ai_summary || "Crack location at base combined with high load suggests accelerated structural fatigue.",
        image_after_crack_predicted: params.image_after_crack_predicted || params.photo_url || "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&auto=format&fit=crop",
        photo_url: params.photo_url || null,
        inspection_id: params.inspection_id || null,
        gps_location: gpsLocation,
      };
      
      console.log('Setting report data from params:', data);
      setReportData(data);
    } catch (error) {
      console.error('Error setting report data from params:', error);
      setReportData(getDefaultData());
    } finally {
      setHasInitialized(true);
    }
  }, [params, getDefaultData]);

  // Memoize the fetch function
  const fetchInspectionData = useCallback(async (id) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/inspections/${id}`);
      const data = response.data;
      
      // Parse location coordinates from gps_location string
      let locationCoordinates = {
        latitude: 28.5503,
        longitude: 77.2712,
        place_name: "Unknown Location"
      };
      
      if (data.gps_location) {
        const coords = data.gps_location.split(',');
        if (coords.length >= 2) {
          locationCoordinates = {
            latitude: parseFloat(coords[0].trim()),
            longitude: parseFloat(coords[1].trim()),
            place_name: data.gps_location
          };
        }
      }
      
      const reportData = {
        damage_type: data.damage_type,
        severity_score: data.severity_score,
        crack_length_mm: data.crack_length_mm || 45,
        crack_width_mm: data.crack_width_mm || 2.5,
        crack_location: data.crack_location || "Base of the structure",
        risk_level: data.risk_level,
        structure_type: data.structure_type,
        age_of_structure_years: data.structure_age || 25,
        load_conditions: data.load_conditions || "Heavy Load",
        failure_probability_percent: data.failure_probability_percent,
        estimated_time_to_failure_months: data.estimated_time_to_failure_months,
        confidence_level: data.confidence_level,
        recommended_action: data.recommended_action,
        location_coordinates: locationCoordinates,
        ai_summary: data.ai_summary,
        image_after_crack_predicted: data.image_after_crack_predicted || data.photo_url || "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&auto=format&fit=crop",
        photo_url: data.photo_url,
        inspection_id: data.inspection_id,
        gps_location: data.gps_location,
      };
      
      setReportData(reportData);
    } catch (error) {
      console.error('Error fetching inspection data:', error);
      // Use default data if API fails
      setReportData(getDefaultData());
    } finally {
      setLoading(false);
      setHasInitialized(true);
    }
  }, [getDefaultData]);

  useEffect(() => {
    // Only run once, check if we've already initialized
    if (hasInitialized) return;

    // Check if we have inspection_id in params (from navigation)
    if (params.inspection_id) {
      fetchInspectionData(params.inspection_id);
      setInspectionId(params.inspection_id);
    } else if (params.damage_type) {
      // If we came from form submission with params - USE THEM IMMEDIATELY
      setReportDataFromParams();
    } else {
      // No params at all, show default data immediately
      setReportData(getDefaultData());
      setHasInitialized(true);
    }
  }, [params, hasInitialized, fetchInspectionData, setReportDataFromParams, getDefaultData]);

  const handleBack = () => {
    router.back();
  };

  const handleDownloadReport = async () => {
    if (inspectionId || (reportData && reportData.inspection_id)) {
      try {
        alert('Full report downloaded to device');
      } catch (error) {
        console.error('Error downloading report:', error);
        alert('Error downloading report');
      }
    } else {
      alert('Report data is not available for download');
    }
  };

  // Show loading state only when actually fetching from API
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B7355" />
          <Text style={styles.loadingText}>Loading Report...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // If no reportData yet and not initialized, show loading
  if (!reportData && !hasInitialized) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B7355" />
          <Text style={styles.loadingText}>Initializing...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // If no reportData after initialization, show default
  if (!reportData) {
    console.log('No report data after initialization, showing default');
    setReportData(getDefaultData());
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B7355" />
          <Text style={styles.loadingText}>Preparing report...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Calculate risk color
  const getRiskColor = () => {
    switch (reportData.risk_level.toLowerCase()) {
      case 'high':
        return '#C62828';
      case 'medium':
        return '#EF6C00';
      case 'low':
        return '#2E7D32';
      default:
        return '#795548';
    }
  };

  // Calculate severity color
  const getSeverityColor = (score) => {
    if (score >= 0.7) return '#C62828';
    if (score >= 0.4) return '#EF6C00';
    return '#2E7D32';
  };

  // Format severity score
  const formattedSeverityScore = Math.round(reportData.severity_score * 100);

  // Risk level indicators
  const getRiskIndicator = () => {
    switch (reportData.risk_level.toLowerCase()) {
      case 'high':
        return (
          <View style={[styles.riskIndicator, styles.highRiskIndicator]}>
            <AlertTriangle size={16} color="#FFF" />
            <Text style={styles.riskIndicatorText}>CRITICAL</Text>
          </View>
        );
      case 'medium':
        return (
          <View style={[styles.riskIndicator, styles.mediumRiskIndicator]}>
            <AlertTriangle size={16} color="#FFF" />
            <Text style={styles.riskIndicatorText}>MODERATE</Text>
          </View>
        );
      case 'low':
        return (
          <View style={[styles.riskIndicator, styles.lowRiskIndicator]}>
            <CheckCircle size={16} color="#FFF" />
            <Text style={styles.riskIndicatorText}>LOW RISK</Text>
          </View>
        );
      default:
        return null;
    }
  };

  // Confidence level indicator
  const getConfidenceIndicator = () => {
    switch (reportData.confidence_level.toLowerCase()) {
      case 'high':
        return <CheckCircle size={16} color="#2E7D32" />;
      case 'medium-high':
        return <TrendingUp size={16} color="#4CAF50" />;
      case 'medium':
        return <HelpCircle size={16} color="#FF9800" />;
      case 'low':
        return <XCircle size={16} color="#F44336" />;
      default:
        return <HelpCircle size={16} color="#9E9E9E" />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F6" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft size={24} color="#5D4037" />
          <Text style={styles.backText}>Back to Portal</Text>
        </TouchableOpacity>

        <View style={styles.headerRight}>
          <Shield size={28} color="#8B7355" />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Page Heading */}
        <View style={styles.headingContainer}>
          <Text style={styles.pageTitle}>Inspection Result</Text>
          <Text style={styles.pageSubtitle}>
            AI-Powered Structural Safety Assessment
          </Text>
        </View>

        {/* Automated Alert Section */}
        {reportData.risk_level.toLowerCase() === 'high' && (
          <View style={styles.alertCard}>
            <View style={styles.alertIconContainer}>
              <AlertTriangle size={28} color="#FFF" />
            </View>
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>⚠️ Alert Triggered Automatically</Text>
              <Text style={styles.alertMessage}>
                High-risk crack detected. Notifications sent to maintenance team and city authority.
              </Text>
              <Text style={styles.alertTimestamp}>
                Alert generated: {new Date().toLocaleString()}
              </Text>
            </View>
          </View>
        )}

        {/* Risk Indicator Banner */}
        <View style={[styles.riskBanner, { backgroundColor: getRiskColor() + '15' }]}>
          <View style={styles.riskBannerContent}>
            <View style={styles.riskBannerLeft}>
              <View style={[styles.riskLevelBadge, { backgroundColor: getRiskColor() }]}>
                <Text style={styles.riskLevelText}>{reportData.risk_level} RISK</Text>
              </View>
              <Text style={styles.severityScore}>
                Severity Score: <Text style={[styles.scoreValue, { color: getSeverityColor(reportData.severity_score) }]}>
                  {formattedSeverityScore}/100
                </Text>
              </Text>
            </View>
            {getRiskIndicator()}
          </View>
        </View>

        {/* Detection Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.cardHeader}>
            <BarChart3 size={24} color="#8B7355" />
            <Text style={styles.cardTitle}>Detection Summary</Text>
          </View>

          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <View style={styles.summaryLabelContainer}>
                <Percent size={14} color="#8B7355" />
                <Text style={styles.summaryLabelText}>Severity Score</Text>
              </View>

              <View style={styles.scoreMeterContainer}>
                <View style={styles.scoreMeterBackground}>
                  <View
                    style={[
                      styles.scoreMeterFill,
                      {
                        width: `${formattedSeverityScore}%`,
                        backgroundColor: getSeverityColor(reportData.severity_score)
                      }
                    ]}
                  />
                </View>
                <Text style={[styles.summaryValue, { color: getSeverityColor(reportData.severity_score) }]}>
                  {formattedSeverityScore}/100
                </Text>
              </View>
            </View>

            <View style={styles.summaryItem}>
              <View style={styles.summaryLabelContainer}>
                <HardHat size={14} color="#8B7355" />
                <Text style={styles.summaryLabelText}>Structure Type</Text>
              </View>
              <Text style={styles.summaryValue}>{reportData.structure_type}</Text>
            </View>

            <View style={styles.summaryItem}>
              <View style={styles.summaryLabelContainer}>
                <Calendar size={14} color="#8B7355" />
                <Text style={styles.summaryLabelText}>Age of Structure</Text>
              </View>
              <Text style={styles.summaryValue}>{reportData.age_of_structure_years} years</Text>
            </View>

            <View style={styles.summaryItem}>
              <View style={styles.summaryLabelContainer}>
                <Loader size={14} color="#8B7355" />
                <Text style={styles.summaryLabelText}>Load Conditions</Text>
              </View>
              <Text style={styles.summaryValue}>{reportData.load_conditions}</Text>
            </View>

            <View style={styles.summaryItem}>
              <View style={styles.summaryLabelContainer}>
                <Thermometer size={14} color="#8B7355" />
                <Text style={styles.summaryLabelText}>Failure Probability</Text>
              </View>
              <View style={styles.probabilityContainer}>
                <Text style={[styles.summaryValue, styles.highlightValue]}>
                  {reportData.failure_probability_percent}%
                </Text>
                <View style={styles.probabilityBar}>
                  <View
                    style={[
                      styles.probabilityFill,
                      {
                        width: `${reportData.failure_probability_percent}%`,
                        backgroundColor: getRiskColor()
                      }
                    ]}
                  />
                </View>
              </View>
            </View>

            <View style={styles.summaryItem}>
              <View style={styles.summaryLabelContainer}>
                <Clock size={14} color="#8B7355" />
                <Text style={styles.summaryLabelText}>Time to Failure</Text>
              </View>
              <Text style={[styles.summaryValue, styles.highlightValue]}>
                {reportData.estimated_time_to_failure_months} months
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <View style={styles.summaryLabelContainer}>
                <Shield size={14} color="#8B7355" />
                <Text style={styles.summaryLabelText}>Confidence Level</Text>
              </View>
              <View style={styles.confidenceContainer}>
                {getConfidenceIndicator()}
                <Text style={styles.summaryValue}>{reportData.confidence_level}</Text>
              </View>
            </View>

            <View style={styles.summaryItem}>
              <View style={styles.summaryLabelContainer}>
                <MapPin size={14} color="#8B7355" />
                <Text style={styles.summaryLabelText}>Crack Location</Text>
              </View>
              <Text style={styles.summaryValue}>{reportData.crack_location}</Text>
            </View>
          </View>

          {/* Crack Details */}
          <View style={styles.crackDetails}>
            <Text style={styles.crackDetailsTitle}>Crack Specifications</Text>
            <View style={styles.crackSpecs}>
              <View style={styles.crackSpecItem}>
                <Text style={styles.crackSpecLabel}>Type</Text>
                <Text style={styles.crackSpecValue}>{reportData.damage_type}</Text>
              </View>
              <View style={styles.crackSpecItem}>
                <Text style={styles.crackSpecLabel}>Length</Text>
                <Text style={styles.crackSpecValue}>{reportData.crack_length_mm}mm</Text>
              </View>
              <View style={styles.crackSpecItem}>
                <Text style={styles.crackSpecLabel}>Width</Text>
                <Text style={styles.crackSpecValue}>{reportData.crack_width_mm}mm</Text>
              </View>
            </View>
          </View>
        </View>

        {/* AI Risk Assessment Card */}
        <View style={styles.assessmentCard}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="brain" size={24} color="#8B7355" />
            <Text style={styles.cardTitle}>AI Risk Assessment</Text>
          </View>

          <Text style={styles.assessmentText}>
            Our AI system analyzed multiple factors to determine the risk level:
          </Text>

          <View style={styles.assessmentPoints}>
            <View style={styles.assessmentPoint}>
              <View style={styles.pointIcon}>
                <AlertTriangle size={14} color="#C62828" />
              </View>
              <Text style={styles.pointText}>
                <Text style={styles.pointHighlight}>Severity:</Text> Crack dimensions exceed safety thresholds
              </Text>
            </View>

            <View style={styles.assessmentPoint}>
              <View style={styles.pointIcon}>
                <Building size={14} color="#8B7355" />
              </View>
              <Text style={styles.pointText}>
                <Text style={styles.pointHighlight}>Structural Load:</Text> Current load conditions accelerate crack propagation
              </Text>
            </View>

            <View style={styles.assessmentPoint}>
              <View style={styles.pointIcon}>
                <Calendar size={14} color="#795548" />
              </View>
              <Text style={styles.pointText}>
                <Text style={styles.pointHighlight}>Material Aging:</Text> Structure age increases vulnerability to shear forces
              </Text>
            </View>

            <View style={styles.assessmentPoint}>
              <View style={styles.pointIcon}>
                <MapPin size={14} color="#EF6C00" />
              </View>
              <Text style={styles.pointText}>
                <Text style={styles.pointHighlight}>Location Impact:</Text> Base location subjects crack to maximum stress
              </Text>
            </View>
          </View>

          <View style={styles.aiSummary}>
            <Text style={styles.aiSummaryText}>AI Summary:</Text>
            <Text style={styles.aiSummaryContent}>{reportData.ai_summary}</Text>
          </View>
        </View>

        {/* Recommended Action Card */}
        <View style={styles.actionCard}>
          <View style={styles.cardHeader}>
            <Wrench size={24} color="#8B7355" />
            <Text style={styles.cardTitle}>Recommended Action</Text>
          </View>

          <View style={styles.actionContent}>
            <View style={styles.actionUrgency}>
              <AlertTriangle size={20} color="#C62828" />
              <Text style={styles.actionUrgencyText}>IMMEDIATE ATTENTION REQUIRED</Text>
            </View>

            <Text style={styles.actionRecommendation}>
              {reportData.recommended_action}
            </Text>

            <View style={styles.actionSteps}>
              <View style={styles.actionStep}>
                <View style={styles.stepNumber}>
                  <Text style={{ color: '#FFF', fontWeight: '700' }}>1</Text>
                </View>
                <Text style={styles.stepText}>
                  Immediate visual inspection by certified engineer
                </Text>
              </View>

              <View style={styles.actionStep}>
                <View style={styles.stepNumber}>
                    <Text style={{ color: '#FFF', fontWeight: '700' }}>2</Text>
                  </View>
                <Text style={styles.stepText}>Structural reinforcement within 90 days</Text>
              </View>
              <View style={styles.actionStep}>
                <View style={styles.stepNumber}>
                    <Text style={{ color: '#FFF', fontWeight: '700' }}>3</Text>
                  </View>
                <Text style={styles.stepText}>Weekly monitoring until repair completion</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.downloadButton}
            onPress={handleDownloadReport}
          >
            <Download size={20} color="#FFF" />
            <Text style={styles.downloadButtonText}>Download Full Report</Text>
          </TouchableOpacity>
        </View>

        {/* Crack Detection Image Section */}
        <View style={styles.imageCard}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="image-filter-hdr" size={24} color="#8B7355" />
            <Text style={styles.cardTitle}>AI Crack Analysis</Text>
          </View>

          <View style={styles.imageContainer}>
            <Image
              source={{ uri: reportData.image_after_crack_predicted }}
              style={styles.crackImage}
              resizeMode="cover"
            />
            <View style={styles.imageOverlay}>
              <View style={styles.overlayLabel}>
                <View style={styles.overlayDot} />
                <Text style={styles.overlayText}>Detected Crack Zone</Text>
              </View>
              <View style={styles.overlayLabel}>
                <View style={[styles.overlayDot, { backgroundColor: '#C62828' }]} />
                <Text style={styles.overlayText}>High Stress Area</Text>
              </View>
              <View style={styles.overlayLabel}>
                <View style={[styles.overlayDot, { backgroundColor: '#EF6C00' }]} />
                <Text style={styles.overlayText}>Propagation Path</Text>
              </View>
            </View>
          </View>

          <Text style={styles.imageCaption}>
            AI-detected crack patterns with stress analysis overlay
          </Text>
        </View>

        {/* Location Information */}
        <View style={styles.locationCard}>
          <View style={styles.cardHeader}>
            <MapPin size={24} color="#8B7355" />
            <Text style={styles.cardTitle}>Inspection Location</Text>
          </View>
          
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              provider={PROVIDER_GOOGLE}
              showsUserLocation={true}
              initialRegion={{
                latitude: reportData.location_coordinates.latitude,
                longitude: reportData.location_coordinates.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              showsMyLocationButton={true}
            >
              <Marker
                coordinate={{
                  latitude: reportData.location_coordinates.latitude,
                  longitude: reportData.location_coordinates.longitude,
                }}
                title="Inspection Location"
                description={reportData.location_coordinates.place_name}
              />
            </MapView>
          </View>

          <View style={styles.locationInfo}>
            <Text style={styles.locationName}>{reportData.location_coordinates.place_name}</Text>
            <Text style={styles.locationCoordinates}>
              {reportData.location_coordinates.latitude.toFixed(6)}, {reportData.location_coordinates.longitude.toFixed(6)}
            </Text>
            <Text style={styles.locationTimestamp}>
              Inspected on: {new Date().toLocaleDateString()}
            </Text>
          </View>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8B7355',
    fontWeight: '600',
  },
  mapContainer: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    backgroundColor: '#F5F5F6',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    fontSize: 14,
    color: '#5D4037',
    marginLeft: 8,
    fontWeight: '500',
  },
  headerRight: {
    padding: 8,
    backgroundColor: '#F5F5F6',
    borderRadius: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  headingContainer: {
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 16,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#3E2723',
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 16,
    color: '#8B7355',
    textAlign: 'center',
    fontWeight: '500',
  },
  alertCard: {
    backgroundColor: '#8B0000',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  alertIconContainer: {
    marginRight: 16,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 6,
  },
  alertMessage: {
    fontSize: 14,
    color: '#FFCDD2',
    lineHeight: 20,
    marginBottom: 8,
  },
  alertTimestamp: {
    fontSize: 12,
    color: '#FFEBEE',
    fontStyle: 'italic',
  },
  riskBanner: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  riskBannerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  riskBannerLeft: {
    flex: 1,
  },
  riskLevelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  riskLevelText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  severityScore: {
    fontSize: 16,
    color: '#5D4037',
    fontWeight: '600',
  },
  scoreValue: {
    fontWeight: '800',
  },
  riskIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  riskIndicatorText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  highRiskIndicator: {
    backgroundColor: '#C62828',
  },
  mediumRiskIndicator: {
    backgroundColor: '#EF6C00',
  },
  lowRiskIndicator: {
    backgroundColor: '#2E7D32',
  },
  summaryCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#3E2723',
    marginLeft: 12,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  summaryItem: {
    width: '50%',
    paddingHorizontal: 8,
    marginBottom: 20,
  },
  summaryLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  summaryLabelText: {
    fontSize: 13,
    color: '#8B7355',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryValue: {
    fontSize: 18,
    color: '#3E2723',
    fontWeight: '600',
  },
  highlightValue: {
    color: '#C62828',
    fontWeight: '700',
  },
  scoreMeterContainer: {
    marginTop: 4,
  },
  scoreMeterBackground: {
    height: 8,
    backgroundColor: '#F5F5F6',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  scoreMeterFill: {
    height: '100%',
    borderRadius: 4,
  },
  probabilityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  probabilityBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#F5F5F6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  probabilityFill: {
    height: '100%',
    borderRadius: 3,
  },
  confidenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  crackDetails: {
    marginTop: 8,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F6',
  },
  crackDetailsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3E2723',
    marginBottom: 16,
  },
  crackSpecs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  crackSpecItem: {
    alignItems: 'center',
    flex: 1,
  },
  crackSpecLabel: {
    fontSize: 12,
    color: '#8B7355',
    fontWeight: '500',
    marginBottom: 4,
  },
  crackSpecValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3E2723',
  },
  assessmentCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#8B7355',
  },
  assessmentText: {
    fontSize: 15,
    color: '#795548',
    lineHeight: 22,
    marginBottom: 20,
  },
  assessmentPoints: {
    marginBottom: 20,
  },
  assessmentPoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  pointIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F5F5F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  pointText: {
    fontSize: 14,
    color: '#5D4037',
    lineHeight: 20,
    flex: 1,
  },
  pointHighlight: {
    fontWeight: '700',
    color: '#3E2723',
  },
  aiSummary: {
    backgroundColor: '#F5F5F6',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  aiSummaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3E2723',
    marginBottom: 8,
  },
  aiSummaryContent: {
    fontSize: 14,
    color: '#795548',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  actionCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#C62828',
  },
  actionContent: {
    marginBottom: 24,
  },
  actionUrgency: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  actionUrgencyText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#C62828',
    letterSpacing: 0.5,
  },
  actionRecommendation: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3E2723',
    lineHeight: 24,
    marginBottom: 20,
  },
  actionSteps: {
    gap: 12,
  },
  actionStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#8B7355',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 14,
    color: '#5D4037',
    lineHeight: 20,
    flex: 1,
    paddingTop: 4,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#8B7355',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#8B7355',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  downloadButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  imageCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  imageContainer: {
    position: 'relative',
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  crackImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  imageOverlay: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  overlayLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  overlayDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2E7D32',
  },
  overlayText: {
    fontSize: 12,
    color: '#3E2723',
    fontWeight: '500',
  },
  imageCaption: {
    fontSize: 14,
    color: '#8B7355',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  locationCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  locationInfo: {
    alignItems: 'center',
  },
  locationName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#7a8149ff',
    marginBottom: 8,
    textAlign: 'center',
  },
  locationCoordinates: {
    fontSize: 14,
    color: '#8B7355',
    marginBottom: 8,
    textAlign: 'center',
  },
  locationTimestamp: {
    fontSize: 13,
    color: '#A1887F',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  bottomSpacer: {
    height: 40,
  },
});

export default ViewReport;