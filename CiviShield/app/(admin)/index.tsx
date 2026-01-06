import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Modal,
  FlatList,
} from 'react-native';
import {
  Bell,
  LogOut,
  AlertTriangle,
  MapPin,
  TrendingUp,
  TrendingDown,
  Eye,
  CheckCircle,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Map,
  ChevronRight,
  BarChart3,
  Grid3x3
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import NotificationModal from '@/components/NotficationModal';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const { width, height } = Dimensions.get('window');

const index = () => {
  const [selectedMarker, setSelectedMarker] = useState("");
  const [showMapModal, setShowMapModal] = useState(false);
  const [notificationsVisible, setNotificationsVisible] = useState(false);

  // Consolidated data - single source of truth
  const unifiedStructuresData = [
    {
      id: '1',
      buildingName: 'Metro Station Block A',
      location: 'Connaught Place, Delhi',
      coordinates: { latitude: 28.6139, longitude: 77.2090 },
      riskLevel: 'HIGH RISK',
      riskScore: 82,
      trend: 'up',
      status: 'Needs Inspection',
      lastInspection: '2024-01-15',
      nextInspection: '2024-02-15',
      priority: 1,
      crackDetails: {
        width: '3.2mm',
        type: 'Structural Crack',
        depth: '45mm',
        length: '2.3m',
        severity: 'Severe',
        detectionDate: '2024-01-10'
      },
      color: '#FFEBEE',
      textColor: '#C62828',
      markerData: {
        risk: 'high',
        name: 'Connaught Place Metro Pillar - 8'
      },
      analytics: {
        severityHistory: [
          { month: 'Jan 23', value: 45 },
          { month: 'Feb 23', value: 48 },
          { month: 'Mar 23', value: 52 },
          { month: 'Apr 23', value: 55 },
          { month: 'Aug 23', value: 68 },
          { month: 'Sep 23', value: 70 },
          { month: 'Oct 23', value: 72 },
          { month: 'Nov 23', value: 75 },
          { month: 'Dec 23', value: 78 },
          { month: 'Jan 24', value: 82 },
        ],
        riskDistribution: [
          { risk: 'Critical', value: 1, color: '#8B0000' },
          { risk: 'High', value: 3, color: '#C62828' },
          { risk: 'Medium', value: 4, color: '#EF6C00' },
          { risk: 'Low', value: 6, color: '#2E7D32' },
          { risk: 'Safe', value: 5, color: '#4CAF50' },
        ],
        monthlyData: [
          { day: 'Jan', inspections: 4, issues: 3 },
          { day: 'Feb', inspections: 12, issues: 5 },
          { day: 'Mar', inspections: 10, issues: 4 },
          { day: 'Apr', inspections: 15, issues: 7 },
          { day: 'May', inspections: 9, issues: 2 },
          { day: 'Jun', inspections: 5, issues: 1 },
          { day: 'Jul', inspections: 3, issues: 0 },
        ]
      },
      recommendation: 'Immediate structural inspection required. Temporary support installation recommended within 48 hours.',
      urgency: 'Immediate',
      teamAssigned: null
    },
    {
      id: '2',
      buildingName: 'Railway Bridge 42',
      location: 'Yamuna Expressway',
      coordinates: { latitude: 28.7041, longitude: 77.1025 },
      riskLevel: 'HIGH RISK',
      riskScore: 78,
      trend: 'up',
      status: 'Needs Inspection',
      lastInspection: '2024-01-10',
      nextInspection: '2024-02-10',
      priority: 2,
      crackDetails: {
        width: '2.8mm',
        type: 'Shear Crack',
        depth: '38mm',
        length: '1.8m',
        severity: 'High',
        detectionDate: '2024-01-08'
      },
      color: '#FFEBEE',
      textColor: '#C62828',
      markerData: {
        risk: 'high',
        name: 'Yamuna Express way - Bridge 42 Pillar'
      },
      analytics: {
        severityHistory: [
          { month: 'Jan 23', value: 40 },
          { month: 'Feb 23', value: 42 },
          { month: 'Mar 23', value: 45 },
          { month: 'Apr 23', value: 48 },
          { month: 'May 23', value: 52 },
          { month: 'Jun 23', value: 58 },
          { month: 'Jul 23', value: 62 },
          { month: 'Aug 23', value: 65 },
          { month: 'Sep 23', value: 70 },
          { month: 'Jan 24', value: 78 },
        ],
        riskDistribution: [
          { risk: 'Critical', value: 1, color: '#8B0000' },
          { risk: 'High', value: 2, color: '#C62828' },
          { risk: 'Medium', value: 3, color: '#EF6C00' },
          { risk: 'Low', value: 5, color: '#2E7D32' },
          { risk: 'Safe', value: 4, color: '#4CAF50' },
        ],
        monthlyData: [
          { day: 'Jan', inspections: 3, issues: 2 },
          { day: 'Feb', inspections: 8, issues: 3 },
          { day: 'Mar', inspections: 6, issues: 2 },
          { day: 'Apr', inspections: 10, issues: 4 },
          { day: 'May', inspections: 7, issues: 2 },
          { day: 'Jun', inspections: 4, issues: 1 },
          { day: 'Jul', inspections: 2, issues: 0 },
        ]
      },
      recommendation: 'Detailed inspection required. Monitor expansion weekly.',
      urgency: 'Within 7 days',
      teamAssigned: 'Bridge Maintenance Team A'
    },
    {
      id: '3',
      buildingName: 'Flyover Section C',
      location: 'Outer Ring Road, Delhi',
      coordinates: { latitude: 28.5355, longitude: 77.3910 },
      riskLevel: 'MEDIUM RISK',
      riskScore: 61,
      trend: 'stable',
      status: 'Under Monitoring',
      lastInspection: '2024-01-20',
      nextInspection: '2024-03-01',
      priority: 3,
      crackDetails: {
        width: '1.6mm',
        type: 'Flexural Crack',
        depth: '22mm',
        length: '1.1m',
        severity: 'Moderate',
        detectionDate: '2024-01-18'
      },
      color: '#FFF3E0',
      textColor: '#EF6C00',
      markerData: {
        risk: 'medium',
        name: 'Outer Ring Road Flyover - Section C'
      },
      analytics: {
        severityHistory: [
          { month: 'Jan 23', value: 30 },
          { month: 'Apr 23', value: 35 },
          { month: 'Jul 23', value: 42 },
          { month: 'Oct 23', value: 55 },
          { month: 'Jan 24', value: 61 },
        ],
        riskDistribution: [
          { risk: 'Critical', value: 0, color: '#8B0000' },
          { risk: 'High', value: 1, color: '#C62828' },
          { risk: 'Medium', value: 5, color: '#EF6C00' },
          { risk: 'Low', value: 6, color: '#2E7D32' },
          { risk: 'Safe', value: 8, color: '#4CAF50' },
        ],
        monthlyData: [
          { day: 'Jan', inspections: 6, issues: 2 },
          { day: 'Feb', inspections: 9, issues: 3 },
          { day: 'Mar', inspections: 7, issues: 2 },
          { day: 'Apr', inspections: 11, issues: 4 },
          { day: 'May', inspections: 8, issues: 1 },
        ]
      },
      recommendation: 'Continue monitoring. No immediate intervention required.',
      urgency: 'Routine',
      teamAssigned: 'Road Safety Inspection Unit'
    },
    {
      id: '4',
      buildingName: 'Government Hospital Wing B',
      location: 'AIIMS Campus, Delhi',
      coordinates: { latitude: 28.5672, longitude: 77.2100 },
      riskLevel: 'LOW RISK',
      riskScore: 34,
      trend: 'down',
      status: 'Safe',
      lastInspection: '2024-01-05',
      nextInspection: '2024-04-05',
      priority: 4,
      crackDetails: {
        width: '0.6mm',
        type: 'Surface Crack',
        depth: '8mm',
        length: '0.4m',
        severity: 'Low',
        detectionDate: '2024-01-02'
      },
      color: '#E8F5E9',
      textColor: '#2E7D32',
      markerData: {
        risk: 'low',
        name: 'AIIMS Hospital Wing B'
      },
      analytics: {
        severityHistory: [
          { month: 'Jan 23', value: 50 },
          { month: 'Apr 23', value: 45 },
          { month: 'Jul 23', value: 40 },
          { month: 'Oct 23', value: 36 },
          { month: 'Jan 24', value: 34 },
        ],
        riskDistribution: [
          { risk: 'Critical', value: 0, color: '#8B0000' },
          { risk: 'High', value: 0, color: '#C62828' },
          { risk: 'Medium', value: 1, color: '#EF6C00' },
          { risk: 'Low', value: 7, color: '#2E7D32' },
          { risk: 'Safe', value: 12, color: '#4CAF50' },
        ],
        monthlyData: [
          { day: 'Jan', inspections: 2, issues: 0 },
          { day: 'Feb', inspections: 3, issues: 1 },
          { day: 'Mar', inspections: 4, issues: 1 },
        ]
      },
      recommendation: 'No action required. Maintain annual inspections.',
      urgency: 'Low',
      teamAssigned: 'Civil Maintenance Team'
    },
    {
      id: '5',
      buildingName: 'City Water Treatment Plant',
      location: 'Najafgarh, Delhi',
      coordinates: { latitude: 28.6091, longitude: 76.9855 },
      riskLevel: 'HIGH RISK',
      riskScore: 74,
      trend: 'up',
      status: 'Needs Inspection',
      lastInspection: '2023-12-28',
      nextInspection: '2024-01-28',
      priority: 2,
      crackDetails: {
        width: '2.4mm',
        type: 'Corrosion-Induced Crack',
        depth: '40mm',
        length: '1.9m',
        severity: 'High',
        detectionDate: '2023-12-22'
      },
      color: '#FFEBEE',
      textColor: '#C62828',
      markerData: {
        risk: 'high',
        name: 'Najafgarh Water Treatment Facility'
      },
      analytics: {
        severityHistory: [
          { month: 'Jan 23', value: 48 },
          { month: 'Apr 23', value: 52 },
          { month: 'Jul 23', value: 60 },
          { month: 'Oct 23', value: 68 },
          { month: 'Jan 24', value: 74 },
        ],
        riskDistribution: [
          { risk: 'Critical', value: 2, color: '#8B0000' },
          { risk: 'High', value: 4, color: '#C62828' },
          { risk: 'Medium', value: 3, color: '#EF6C00' },
          { risk: 'Low', value: 2, color: '#2E7D32' },
          { risk: 'Safe', value: 1, color: '#4CAF50' },
        ],
        monthlyData: [
          { day: 'Jan', inspections: 5, issues: 3 },
          { day: 'Feb', inspections: 6, issues: 4 },
          { day: 'Mar', inspections: 7, issues: 5 },
        ]
      },
      recommendation: 'Urgent corrosion treatment and structural reinforcement required.',
      urgency: 'Immediate',
      teamAssigned: 'Water Infrastructure Emergency Team'
    }
  ];

  // Statistics data derived from unified data
  const statsCards = [
    { title: 'Total Structures', value: unifiedStructuresData.length.toString(), color: '#8B7355', icon: Grid3x3 },
    { title: 'High Risk', value: unifiedStructuresData.filter(s => s.riskLevel === 'HIGH RISK').length.toString(), color: '#8B0000', icon: AlertTriangle },
    { title: 'Medium Risk', value: unifiedStructuresData.filter(s => s.riskLevel === 'MEDIUM RISK').length.toString(), color: '#DAA520', icon: TrendingUp },
    { title: 'Low Risk', value: unifiedStructuresData.filter(s => s.riskLevel === 'LOW RISK').length.toString(), color: '#228B22', icon: TrendingDown },
    { title: 'Inspections', value: '12', color: '#5D4037', icon: Eye },
  ];

  // Map markers derived from unified data
  const mapMarkers = unifiedStructuresData.map(structure => ({
    id: structure.id,
    lat: structure.coordinates.latitude,
    lng: structure.coordinates.longitude,
    coordinates: structure.coordinates,
    risk: structure.markerData.risk,
    name: structure.markerData.name,
    buildingId: structure.id
  }));

  // Initial region for the map
  const initialRegion = {
    latitude: 28.6139,
    longitude: 77.2090,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  };

  const handleLogout = () => {
    router.replace('/(auth)/auth');
  };

  const handleNotificationPress = () => {
    setNotificationsVisible(!notificationsVisible);
  };

  if (notificationsVisible) {
    return (
      <NotificationModal visible={notificationsVisible} onClose={() => setNotificationsVisible(false)} />
    );
  }

  const handleViewDetails = (structure) => {
    // Navigate with the complete structure data
    router.push({
      pathname: './PlaceView',
      params: {
        // Pass the entire structure as JSON string
        structureData: JSON.stringify(structure)
      }
    });
  };

  const renderRiskLevel = (level) => {
    switch (level) {
      case 'HIGH RISK':
        return <Text style={[styles.riskLevel, styles.highRisk]}>{level}</Text>;
      case 'MEDIUM RISK':
        return <Text style={[styles.riskLevel, styles.mediumRisk]}>{level}</Text>;
      case 'LOW RISK':
        return <Text style={[styles.riskLevel, styles.lowRisk]}>{level}</Text>;
      default:
        return <Text style={styles.riskLevel}>{level}</Text>;
    }
  };

  const renderTrendIcon = (trend) => {
    switch (trend) {
      case 'up':
        return <ArrowUpRight size={16} color="#dc2626" />;
      case 'down':
        return <ArrowDownRight size={16} color="#16a34a" />;
      default:
        return <View style={styles.stableDot} />;
    }
  };

  const renderStatusIcon = (status) => {
    if (status.includes('Resolved')) {
      return <CheckCircle size={16} color="#16a34a" />;
    } else if (status.includes('Inspection')) {
      return <AlertTriangle size={16} color="#dc2626" />;
    } else {
      return <Eye size={16} color="#d97706" />;
    }
  };

  const StatCard = ({ title, value, color, Icon }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statCardHeader}>
        <Icon size={20} color={color} />
        <Text style={styles.statValue}>{value}</Text>
      </View>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  const StructureCard = ({ item }) => (
    <TouchableOpacity
      style={[styles.structureCard, { backgroundColor: item.color }]}
      onPress={() => handleViewDetails(item)}
    >
      <View style={styles.structureCardHeader}>
        <View>
          <Text style={[styles.structureName, { color: item.textColor }]} numberOfLines={1}>
            {item.buildingName}
          </Text>
          <Text style={styles.structureLocation} numberOfLines={1}>
            <MapPin size={12} color="#795548" /> {item.location}
          </Text>
        </View>
        {renderTrendIcon(item.trend)}
      </View>

      <View style={styles.structureCardBody}>
        <View style={styles.riskBadge}>
          <Text style={[styles.riskBadgeText, { color: item.textColor }]}>
            {item.riskLevel}
          </Text>
        </View>

        <View style={styles.statusRow}>
          {renderStatusIcon(item.status)}
          <Text style={styles.statusText}>{item.status}</Text>
        </View>

        <Text style={styles.lastInspection}>
          Last: {item.lastInspection}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.viewMoreBtn}
        onPress={() => handleViewDetails(item)}
      >
        <Text style={styles.viewMoreText}>View Details</Text>
        <ChevronRight size={16} color="#5D4037" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const MapModal = ({ showMapModal, setShowMapModal, handleViewDetails }) => {
    const [selectedMarker, setSelectedMarker] = useState(null);

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={showMapModal}
        onRequestClose={() => setShowMapModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Infrastructure Risk Map</Text>
              <TouchableOpacity onPress={() => setShowMapModal(false)}>
                <XCircle size={24} color="#8B7355" />
              </TouchableOpacity>
            </View>

            <View style={styles.mapContainer}>
              <View style={styles.mapSimulation}>
                <MapView
                  style={{ width: '100%', height: '100%', position: 'absolute' }}
                  provider={PROVIDER_GOOGLE}
                  initialRegion={initialRegion}
                  showsUserLocation={true}
                  showsMyLocationButton={true}
                />

                {mapMarkers.map((marker, index) => {
                  const row = Math.floor(index / 3);
                  const col = index % 3;
                  const left = 20 + col * (width * 0.9 - 120) / 3;
                  const top = 20 + row * 100;

                  return (
                    <TouchableOpacity
                      key={marker.id}
                      style={[
                        styles.mapMarker,
                        marker.risk === 'high' ? styles.highMarker :
                          marker.risk === 'medium' ? styles.mediumMarker :
                            styles.lowMarker,
                        { left, top }
                      ]}
                      onPress={() => setSelectedMarker(marker)}
                    >
                      <Text style={styles.markerText}>
                        {marker.risk === 'high' ? '🔴' :
                          marker.risk === 'medium' ? '🟠' : '🟢'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.mapLegend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.highMarker]} />
                  <Text style={styles.legendText}>High Risk (3)</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.mediumMarker]} />
                  <Text style={styles.legendText}>Medium Risk (3)</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.lowMarker]} />
                  <Text style={styles.legendText}>Low Risk (3)</Text>
                </View>
              </View>
            </View>

            {selectedMarker && (
              <View style={styles.markerDetails}>
                <Text style={styles.detailTitle}>{selectedMarker.name}</Text>
                <Text style={[
                  styles.detailRisk,
                  selectedMarker.risk === 'high' ? styles.highRisk :
                    selectedMarker.risk === 'medium' ? styles.mediumRisk :
                      styles.lowRisk
                ]}>
                  {selectedMarker.risk.toUpperCase()} RISK
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#3E2723" />

      {/* Top Navigation Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.appName}>Civi Shield AI</Text>
          <Text style={styles.appSubtitle}>Admin Dashboard</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.notificationBtn}
            onPress={handleNotificationPress}
          >
            <Bell size={24} color="#D7CCC8" />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogout}
          >
            <LogOut size={20} color="#D7CCC8" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Critical Alert */}
        <View style={styles.alertBox}>
          <AlertTriangle size={24} color="#FFF" />
          <Text style={styles.alertText}>⚠️ 3 High-Risk Cracks Detected Today</Text>
        </View>

        {/* Statistics Overview Cards */}
        <View style={styles.statsGrid}>
          {statsCards.map((stat, index) => (
            <StatCard
              key={index}
              title={stat.title}
              value={stat.value}
              color={stat.color}
              Icon={stat.icon}
            />
          ))}
        </View>

        {/* Interactive Map Section */}
        <TouchableOpacity
          style={styles.mapCard}
          onPress={() => setShowMapModal(true)}
        >
          <View style={styles.mapCardHeader}>
            <View style={styles.mapTitleContainer}>
              <Map size={24} color="#8B7355" />
              <Text style={styles.mapTitle}>Infrastructure Risk Map</Text>
            </View>
            <Text style={styles.mapSubtitle}>Click to explore</Text>
          </View>
          <View style={styles.mapPreview}>
            <MapView
              style={{ width: '100%', height: 150 }}
              provider={PROVIDER_GOOGLE}
              initialRegion={initialRegion}
              scrollEnabled={false}
              zoomEnabled={false}
              pitchEnabled={false}
              rotateEnabled={false}
            />
          </View>
        </TouchableOpacity>

        {/* Monitored Structures Grid */}
        <View style={styles.structuresContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Monitored Structures</Text>
            <TouchableOpacity style={styles.viewAllBtn}>
              <Text style={styles.viewAllText}>View All</Text>
              <ChevronRight size={16} color="#5D4037" />
            </TouchableOpacity>
          </View>

          <View style={styles.structuresGrid}>
            {unifiedStructuresData.map((item) => (
              <StructureCard key={item.id} item={item} />
            ))}
          </View>
        </View>
      </ScrollView>

      <MapModal
        showMapModal={showMapModal}
        setShowMapModal={setShowMapModal}
        handleViewDetails={handleViewDetails}
      />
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
  appName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#D7CCC8',
    letterSpacing: 0.5,
  },
  appSubtitle: {
    fontSize: 14,
    color: '#A1887F',
    marginTop: 2,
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
  logoutBtn: {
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
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B0000',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    gap: 12,
  },
  alertText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: (width - 48) / 2.0,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#3E2723',
  },
  statTitle: {
    fontSize: 12,
    color: '#795548',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  mapCard: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  mapCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  mapTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mapTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3E2723',
  },
  mapSubtitle: {
    fontSize: 12,
    color: '#8B7355',
    fontStyle: 'italic',
  },
  mapPreview: {
    backgroundColor: '#F5F5F6',
    borderRadius: 6,
    overflow: 'hidden',
    height: 150,
  },
  structuresContainer: {
    marginBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3E2723',
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    fontSize: 14,
    color: '#5D4037',
    fontWeight: '500',
  },
  structuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  structureCard: {
    width: (width - 48) / 2, // 2 cards per row
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  structureCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  structureName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    flex: 1,
  },
  structureLocation: {
    fontSize: 12,
    color: '#795548',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  structureCardBody: {
    marginBottom: 12,
  },
  riskBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  riskBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  statusText: {
    fontSize: 13,
    color: '#795548',
    fontWeight: '500',
  },
  lastInspection: {
    fontSize: 11,
    color: '#8B7355',
    fontStyle: 'italic',
  },
  viewMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    backgroundColor: '#fecf00',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  viewMoreBtn2: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
    // backgroundColor: '#fecf00',
    borderRadius: 6,
    // borderWidth: 1,
    // borderColor: '#E0E0E0',
  },
  viewMoreText: {
    fontSize: 12,
    color: '#5D4037',
    fontWeight: '500',
  },
  riskLevel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    overflow: 'hidden',
    textAlign: 'center',
  },
  highRisk: {
    backgroundColor: '#FFEBEE',
    color: '#C62828',
  },
  mediumRisk: {
    backgroundColor: '#FFF3E0',
    color: '#EF6C00',
  },
  lowRisk: {
    backgroundColor: '#E8F5E9',
    color: '#2E7D32',
  },
  stableDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9E9E9E',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: width * 0.9,
    maxHeight: height * 0.8,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#3E2723',
  },
  mapContainer: {
    marginBottom: 16,
  },
  mapSimulation: {
    height: 300,
    backgroundColor: '#F5F5F6',
    borderRadius: 8,
    position: 'relative',
    marginBottom: 12,
    overflow: 'hidden',
  },
  mapMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  highMarker: {
    backgroundColor: '#FFEBEE',
    borderWidth: 3,
    borderColor: '#C62828',
  },
  mediumMarker: {
    backgroundColor: '#FFF3E0',
    borderWidth: 3,
    borderColor: '#EF6C00',
  },
  lowMarker: {
    backgroundColor: '#E8F5E9',
    borderWidth: 3,
    borderColor: '#2E7D32',
  },
  markerText: {
    fontSize: 20,
  },
  mapLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  legendText: {
    fontSize: 12,
    color: '#795548',
  },
  markerDetails: {
    padding: 16,
    backgroundColor: '#F5F5F6',
    borderRadius: 8,
    alignItems: 'center',
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3E2723',
    marginBottom: 8,
  },
  detailRisk: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
  },
  viewDetailsBtn: {
    backgroundColor: '#5D4037',
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 6,
  },
  viewDetailsText: {
    color: '#FFF',
    fontWeight: '500',
  },
});

export default index;