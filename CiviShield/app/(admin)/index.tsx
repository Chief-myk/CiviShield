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


  // Data for monitored structures - updated with more fields
  const structuresData = [
    {
      id: '1',
      buildingName: 'Metro Station Block A',
      location: 'Connaught Place, Delhi',
      riskLevel: 'HIGH RISK',
      trend: 'up',
      status: 'Needs Inspection',
      lastInspection: '2024-01-15',
      priority: 1,
      color: '#FFEBEE',
      textColor: '#C62828'
    },
    {
      id: '2',
      buildingName: 'Railway Bridge 42',
      location: 'Yamuna Expressway',
      riskLevel: 'HIGH RISK',
      trend: 'up',
      status: 'Needs Inspection',
      lastInspection: '2024-01-10',
      priority: 2,
      color: '#FFEBEE',
      textColor: '#C62828'
    },
    {
      id: '3',
      buildingName: 'Municipal Building C-12',
      location: 'Karol Bagh',
      riskLevel: 'HIGH RISK',
      trend: 'stable',
      status: 'Monitored',
      lastInspection: '2024-01-05',
      priority: 3,
      color: '#FFEBEE',
      textColor: '#C62828'
    },
    {
      id: '4',
      buildingName: 'Flyover Junction 7',
      location: 'Ring Road South',
      riskLevel: 'MEDIUM RISK',
      trend: 'down',
      status: 'Monitored',
      lastInspection: '2023-12-20',
      priority: 4,
      color: '#FFF3E0',
      textColor: '#EF6C00'
    },
    {
      id: '5',
      buildingName: 'Road Underpass NH-8',
      location: 'Mahipalpur',
      riskLevel: 'MEDIUM RISK',
      trend: 'stable',
      status: 'Monitored',
      lastInspection: '2023-12-15',
      priority: 5,
      color: '#FFF3E0',
      textColor: '#EF6C00'
    },
    {
      id: '6',
      buildingName: 'School Building S-23',
      location: 'Dwarka Sector 10',
      riskLevel: 'MEDIUM RISK',
      trend: 'down',
      status: 'Resolved',
      lastInspection: '2023-12-10',
      priority: 6,
      color: '#FFF3E0',
      textColor: '#EF6C00'
    },
    {
      id: '7',
      buildingName: 'Metro Pillar M-156',
      location: 'Nehru Place',
      riskLevel: 'LOW RISK',
      trend: 'stable',
      status: 'Monitored',
      lastInspection: '2023-12-05',
      priority: 7,
      color: '#E8F5E9',
      textColor: '#2E7D32'
    },
    {
      id: '8',
      buildingName: 'Community Center CC-8',
      location: 'Vasant Kunj',
      riskLevel: 'LOW RISK',
      trend: 'stable',
      status: 'Monitored',
      lastInspection: '2023-11-30',
      priority: 8,
      color: '#E8F5E9',
      textColor: '#2E7D32'
    },
    {
      id: '9',
      buildingName: 'Parking Complex P-19',
      location: 'Saket',
      riskLevel: 'LOW RISK',
      trend: 'stable',
      status: 'Monitored',
      lastInspection: '2023-11-25',
      priority: 9,
      color: '#E8F5E9',
      textColor: '#2E7D32'
    },
    {
      id: '10',
      buildingName: 'Parking Complex P-19',
      location: 'Saket',
      riskLevel: 'LOW RISK',
      trend: 'stable',
      status: 'Monitored',
      lastInspection: '2023-11-25',
      priority: 9,
      color: '#E8F5E9',
      textColor: '#2E7D32'
    },
  ];

  // Statistics data
  const statsCards = [
    { title: 'Total Structures', value: '9', color: '#8B7355', icon: Grid3x3 },
    { title: 'High Risk', value: '3', color: '#8B0000', icon: AlertTriangle },
    { title: 'Medium Risk', value: '3', color: '#DAA520', icon: TrendingUp },
    { title: 'Low Risk', value: '3', color: '#228B22', icon: TrendingDown },
    { title: 'Inspections', value: '12', color: '#5D4037', icon: Eye },
  ];

  // Map markers data - updated to include coordinates object
  const mapMarkers = [
    {
      id: 1,
      lat: 28.6139,
      lng: 77.2090,
      coordinates: { latitude: 28.6139, longitude: 77.2090 },
      risk: 'high',
      name: 'Connaught Place',
      buildingId: '1'
    },
    {
      id: 2,
      lat: 28.7041,
      lng: 77.1025,
      coordinates: { latitude: 28.7041, longitude: 77.1025 },
      risk: 'high',
      name: 'Yamuna Expwy',
      buildingId: '2'
    },
    {
      id: 3,
      lat: 28.6517,
      lng: 77.1909,
      coordinates: { latitude: 28.6517, longitude: 77.1909 },
      risk: 'high',
      name: 'Karol Bagh',
      buildingId: '3'
    },
    {
      id: 4,
      lat: 28.5355,
      lng: 77.2590,
      coordinates: { latitude: 28.5355, longitude: 77.2590 },
      risk: 'medium',
      name: 'Ring Road South',
      buildingId: '4'
    },
    {
      id: 5,
      lat: 28.5493,
      lng: 77.1260,
      coordinates: { latitude: 28.5493, longitude: 77.1260 },
      risk: 'medium',
      name: 'Mahipalpur',
      buildingId: '5'
    },
    {
      id: 6,
      lat: 28.5925,
      lng: 77.0486,
      coordinates: { latitude: 28.5925, longitude: 77.0486 },
      risk: 'medium',
      name: 'Dwarka',
      buildingId: '6'
    },
    {
      id: 7,
      lat: 28.5503,
      lng: 77.2712,
      coordinates: { latitude: 28.5503, longitude: 77.2712 },
      risk: 'low',
      name: 'Nehru Place',
      buildingId: '7'
    },
    {
      id: 8,
      lat: 28.5318,
      lng: 77.1429,
      coordinates: { latitude: 28.5318, longitude: 77.1429 },
      risk: 'low',
      name: 'Vasant Kunj',
      buildingId: '8'
    },
    {
      id: 9,
      lat: 28.5283,
      lng: 77.2179,
      coordinates: { latitude: 28.5283, longitude: 77.2179 },
      risk: 'low',
      name: 'Saket',
      buildingId: '9'
    },
  ];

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
    // Navigate to view.tsx with the structure data
    router.push({
      pathname: './PlaceView',
      params: {
        id: structure.id,
        buildingName: structure.buildingName,
        location: structure.location,
        riskLevel: structure.riskLevel,
        status: structure.status,
        lastInspection: structure.lastInspection,
        priority: structure.priority.toString(),
        trend: structure.trend,
        color: structure.color,
        textColor: structure.textColor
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
    // Add selectedMarker state inside MapModal
    const [selectedMarker, setSelectedMarker] = useState(null);

    // Copy mapMarkers inside MapModal so it has access to it
    const mapMarkers = [
      {
        id: 1,
        lat: 28.6139,
        lng: 77.2090,
        coordinates: { latitude: 28.6139, longitude: 77.2090 },
        risk: 'high',
        name: 'Connaught Place Metro Pillar - 8',
        buildingId: '1'
      },
      {
        id: 2,
        lat: 28.7041,
        lng: 77.1025,
        coordinates: { latitude: 28.7041, longitude: 77.1025 },
        risk: 'high',
        name: 'Yamuna Express way - Bridge 42 Pillar',
        buildingId: '2'
      },
      {
        id: 3,
        lat: 28.6517,
        lng: 77.1909,
        coordinates: { latitude: 28.6517, longitude: 77.1909 },
        risk: 'high',
        name: 'Karol Bagh - Municipal Building C-12',
        buildingId: '3'
      },
      {
        id: 4,
        lat: 28.5355,
        lng: 77.2590,
        coordinates: { latitude: 28.5355, longitude: 77.2590 },
        risk: 'medium',
        name: 'Ring Road South - Raftar Flyover Junction 7',
        buildingId: '4'
      },
      {
        id: 6,
        lat: 28.5503,
        lng: 77.2712,
        coordinates: { latitude: 28.5503, longitude: 77.2712 },
        risk: 'low',
        name: 'Nehru Place - Metro Pillar M-156',
        buildingId: '7'
      },
    ];

    // Initial region for the map inside MapModal
    const initialRegion = {
      latitude: 28.6139,
      longitude: 77.2090,
      latitudeDelta: 0.1,
      longitudeDelta: 0.1,
    };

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
                {/* Add MapView as background */}
                <MapView
                  style={{ width: '100%', height: '100%', position: 'absolute' }}
                  provider={PROVIDER_GOOGLE}
                  initialRegion={initialRegion}
                  showsUserLocation={true}
                  showsMyLocationButton={true}
                // scrollEnabled={false}
                // zoomEnabled={false}
                // pitchEnabled={false}
                // rotateEnabled={false}
                />

                {/* Keep your existing markers on top */}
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
                {/* <TouchableOpacity
                  style={styles.viewDetailsBtn}
                  onPress={() => {
                    const structure = structuresData.find(s => s.id === selectedMarker.buildingId);
                    if (structure) {
                      setShowMapModal(false);
                      handleViewDetails(structure);
                    }
                  }}
                >
                  <TouchableOpacity 
                   style={styles.viewMoreBtn2}
        onPress={() => handleViewDetails(item)}
                  >
                    <Text style={styles.viewDetailsText}>View Details</Text>
                  </TouchableOpacity>
                </TouchableOpacity> */}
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
            {structuresData.map((item) => (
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