import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import {
  LogOut,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  Shield,
  Bell,
  BarChart3,
  PieChart,
  Calendar,
  Building,
  Train,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import NotificationModal from '@/components/NotficationModal';

const { width, height } = Dimensions.get('window');

const Inspections = () => {

  const [notificationsVisible, setNotificationsVisible] = useState(false);

  // Sample data for pie chart
  const riskDistribution = [
    { category: 'High Risk', value: 12, color: '#C62828' },
    { category: 'Medium Risk', value: 24, color: '#EF6C00' },
    { category: 'Low Risk', value: 64, color: '#2E7D32' },
  ];

  // Sample data for bar chart
  const reportingFrequency = [
    { day: 'Mon', reports: 3 },
    { day: 'Tue', reports: 5 },
    { day: 'Wed', reports: 2 },
    { day: 'Thu', reports: 4 },
    { day: 'Fri', reports: 6 },
    { day: 'Sat', reports: 1 },
    { day: 'Sun', reports: 2 },
  ];

  // Sample inspection history data - removed JSX elements from data
  const inspectionHistory = {
    thisWeek: [
      {
        id: '1',
        location: 'Connaught Place, Delhi',
        structureType: 'Building',
        riskLevel: 'HIGH',
        riskScore: 82,
        submittedOn: '2024-01-20 14:30',
        iconType: 'home',
        iconColor: '#C62828',
      },
      {
        id: '2',
        location: 'Ring Road South',
        structureType: 'Road',
        riskLevel: 'MEDIUM',
        riskScore: 65,
        submittedOn: '2024-01-19 11:15',
        iconType: 'road',
        iconColor: '#EF6C00',
      },
    ],
    lastWeek: [
      {
        id: '3',
        location: 'Yamuna Expressway',
        structureType: 'Bridge',
        riskLevel: 'HIGH',
        riskScore: 78,
        submittedOn: '2024-01-15 09:45',
        iconType: 'bridge',
        iconColor: '#C62828',
      },
      {
        id: '4',
        location: 'Dwarka Sector 10',
        structureType: 'Building',
        riskLevel: 'LOW',
        riskScore: 32,
        submittedOn: '2024-01-14 16:20',
        iconType: 'home',
        iconColor: '#2E7D32',
      },
      {
        id: '5',
        location: 'Nehru Place',
        structureType: 'Railway',
        riskLevel: 'MEDIUM',
        riskScore: 58,
        submittedOn: '2024-01-12 13:10',
        iconType: 'train-variant',
        iconColor: '#EF6C00',
      },
    ],
    twoWeeksAgo: [
      {
        id: '6',
        location: 'Karol Bagh',
        structureType: 'Road',
        riskLevel: 'MEDIUM',
        riskScore: 62,
        submittedOn: '2024-01-08 10:30',
        iconType: 'road',
        iconColor: '#EF6C00',
      },
      {
        id: '7',
        location: 'Mahipalpur',
        structureType: 'Bridge',
        riskLevel: 'LOW',
        riskScore: 28,
        submittedOn: '2024-01-07 15:45',
        iconType: 'bridge',
        iconColor: '#2E7D32',
      },
    ],
  };

  const handleLogout = () => {
    router.replace('/(auth)/auth');
  };

  const handleViewFullRecord = (record) => {
    router.push({
      pathname: '/pages/ViewReport',
      params: record
    });
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'HIGH':
        return '#C62828';
      case 'MEDIUM':
        return '#EF6C00';
      case 'LOW':
        return '#2E7D32';
      default:
        return '#795548';
    }
  };

  const getRiskBackground = (riskLevel) => {
    switch (riskLevel) {
      case 'HIGH':
        return '#FFEBEE';
      case 'MEDIUM':
        return '#FFF3E0';
      case 'LOW':
        return '#E8F5E9';
      default:
        return '#F5F5F6';
    }
  };

  const getStructureIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'road':
        return <MaterialCommunityIcons name="road" size={16} color="#8B7355" />;
      case 'bridge':
        return <MaterialCommunityIcons name="bridge" size={16} color="#8B7355" />;
      case 'railway':
        return <MaterialCommunityIcons name="train-variant" size={16} color="#8B7355" />;
      case 'building':
        return <MaterialCommunityIcons name="home" size={16} color="#8B7355" />;
      default:
        return <MaterialCommunityIcons name="help-circle" size={16} color="#8B7355" />;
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

  const InspectionCard = ({ inspection }) => (
    <View style={styles.inspectionCard}>
      <View style={styles.cardHeader}>
        <View style={styles.locationContainer}>
          <MapPin size={14} color="#8B7355" />
          <Text style={styles.locationText} numberOfLines={1}>
            {inspection.location}
          </Text>
        </View>
        <View style={[styles.riskBadge, { backgroundColor: getRiskBackground(inspection.riskLevel) }]}>
          <Text style={[styles.riskBadgeText, { color: getRiskColor(inspection.riskLevel) }]}>
            {inspection.riskLevel} RISK
          </Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.structureInfo}>
          <View style={styles.structureType}>
            {getStructureIcon(inspection.structureType)}
            <Text style={styles.structureText}>{inspection.structureType}</Text>
          </View>
          <View style={styles.riskScore}>
            <AlertTriangle size={14} color={getRiskColor(inspection.riskLevel)} />
            <Text style={[styles.riskScoreText, { color: getRiskColor(inspection.riskLevel) }]}>
              Score: {inspection.riskScore}
            </Text>
          </View>
        </View>

        <View style={styles.timeInfo}>
          <Clock size={14} color="#A1887F" />
          <Text style={styles.timeText}>{inspection.submittedOn}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.viewRecordButton}
        onPress={() => handleViewFullRecord(inspection)}
      >
        <Text style={styles.viewRecordText}>View Full Record</Text>
        <ChevronRight size={16} color="#8B7355" />
      </TouchableOpacity>
    </View>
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
              <Text style={styles.appSubtitle}>Civilian Portal</Text>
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
        {/* Analytics Overview */}
        <View style={styles.analyticsSection}>
          <View style={styles.sectionHeader}>
            <BarChart3 size={24} color="#8B7355" />
            <Text style={styles.sectionTitle}>Analytics Overview</Text>
          </View>

          {/* Risk Distribution Chart */}
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <PieChart size={20} color="#5D4037" />
              <Text style={styles.chartTitle}>Risk Distribution</Text>
            </View>
            <View style={styles.chartContainer}>
              <View style={styles.pieChartContainer}>
                <View style={styles.pieChart}>
                  <View style={[styles.pieSliceLarge]} />
                  <View style={[styles.pieSliceMedium]} />
                  <View style={[styles.pieSliceSmall]} />
                </View>
                <View style={styles.pieLegend}>
                  {riskDistribution.map((item, index) => (
                    <View key={index} style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                      <Text style={styles.legendLabel}>{item.category}</Text>
                      <Text style={styles.legendValue}>{item.value}%</Text>
                    </View>
                  ))}
                </View>
              </View>
              <View style={styles.chartStats}>
                {/* <Text style={styles.chartStat}>
                  <Text style={styles.chartStatValue}>64%</Text> low risk reports
                </Text> */}
                <Text style={styles.chartStat}>
                  <Text style={styles.chartStatValue}>12%</Text> need immediate attention
                </Text>
              </View>
            </View>
          </View>

          {/* Reporting Frequency Chart */}
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <BarChart3 size={20} color="#5D4037" />
              <Text style={styles.chartTitle}>Reporting Frequency</Text>
            </View>
            <View style={styles.chartContainer}>
              <View style={styles.barChartContainer}>
                <View style={styles.barChart}>
                  {reportingFrequency.map((item, index) => (
                    <View key={index} style={styles.barChartItem}>
                      <View style={styles.barContainer}>
                        <View
                          style={[
                            styles.bar,
                            {
                              height: item.reports * 12,
                              backgroundColor: index === 4 ? '#DAA520' : '#8B7355'
                            }
                          ]}
                        />
                      </View>
                      <Text style={styles.barLabel}>{item.day}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.barChartYAxis}>
                  <Text style={styles.axisLabel}>6</Text>
                  <Text style={styles.axisLabel}>4</Text>
                  <Text style={styles.axisLabel}>2</Text>
                  <Text style={styles.axisLabel}>0</Text>
                </View>
              </View>
              <View style={styles.chartStats}>
                <Text style={styles.chartStat}>
                  <Text style={styles.chartStatValue}>23</Text> total reports
                </Text>
                <Text style={styles.chartStat}>
                  <Text style={styles.chartStatValue}>3.3</Text> average per day
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Inspection History Section */}
        <View style={styles.historySection}>
          <View style={styles.sectionHeader}>
            <Calendar size={24} color="#8B7355" />
            <Text style={styles.sectionTitle}>Inspection History</Text>
          </View>

          {/* This Week */}
          {inspectionHistory.thisWeek.length > 0 && (
            <View style={styles.timeGroup}>
              <View style={styles.timeGroupHeader}>
                <View style={styles.timeGroupIndicator}>
                  <Text style={styles.timeGroupTitle}>This Week</Text>
                  <Text style={styles.timeGroupCount}>
                    {inspectionHistory.thisWeek.length} reports
                  </Text>
                </View>
                <ChevronRight size={20} color="#8B7355" />
              </View>
              {inspectionHistory.thisWeek.map((inspection) => (
                <InspectionCard key={inspection.id} inspection={inspection} />
              ))}
            </View>
          )}

          {/* Last Week */}
          {inspectionHistory.lastWeek.length > 0 && (
            <View style={styles.timeGroup}>
              <View style={styles.timeGroupHeader}>
                <View style={styles.timeGroupIndicator}>
                  <Text style={styles.timeGroupTitle}>Last Week</Text>
                  <Text style={styles.timeGroupCount}>
                    {inspectionHistory.lastWeek.length} reports
                  </Text>
                </View>
                <ChevronRight size={20} color="#8B7355" />
              </View>
              {inspectionHistory.lastWeek.map((inspection) => (
                <InspectionCard key={inspection.id} inspection={inspection} />
              ))}
            </View>
          )}

          {/* 2 Weeks Ago */}
          {inspectionHistory.twoWeeksAgo.length > 0 && (
            <View style={styles.timeGroup}>
              <View style={styles.timeGroupHeader}>
                <View style={styles.timeGroupIndicator}>
                  <Text style={styles.timeGroupTitle}>2 Weeks Ago</Text>
                  <Text style={styles.timeGroupCount}>
                    {inspectionHistory.twoWeeksAgo.length} reports
                  </Text>
                </View>
                <ChevronRight size={20} color="#8B7355" />
              </View>
              {inspectionHistory.twoWeeksAgo.map((inspection) => (
                <InspectionCard key={inspection.id} inspection={inspection} />
              ))}
            </View>
          )}
        </View>

        {/* Bottom Spacing */}
        {/* <View style={styles.bottomSpacer} /> */}
      </ScrollView>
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
  analyticsSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#3E2723',
    marginLeft: 10,
  },
  chartCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3E2723',
    marginLeft: 8,
  },
  chartContainer: {
    minHeight: 180,
  },
  pieChartContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  pieChart: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F5F5F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 30,
    position: 'relative',
    overflow: 'hidden',
  },
  pieSliceLarge: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#2E7D32',
    transform: [{ rotate: '-90deg' }],
  },
  pieSliceMedium: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#EF6C00',
    transform: [{ rotate: '60deg' }],
    opacity: 0.8,
  },
  pieSliceSmall: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#C62828',
    transform: [{ rotate: '120deg' }],
    opacity: 0.9,
  },
  pieLegend: {
    flex: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendLabel: {
    fontSize: 14,
    color: '#5D4037',
    flex: 1,
  },
  legendValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3E2723',
  },
  barChartContainer: {
    flexDirection: 'row',
    height: 150,
    paddingHorizontal: 10,
  },
  barChart: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingBottom: 30,
  },
  barChartItem: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barContainer: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 100,
  },
  bar: {
    width: 20,
    borderRadius: 4,
    marginBottom: 4,
  },
  barLabel: {
    fontSize: 12,
    color: '#795548',
    fontWeight: '500',
  },
  barChartYAxis: {
    width: 30,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingBottom: 30,
    paddingRight: 10,
  },
  axisLabel: {
    fontSize: 10,
    color: '#8B7355',
  },
  chartStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F6',
  },
  chartStat: {
    fontSize: 14,
    color: '#795548',
  },
  chartStatValue: {
    fontWeight: '700',
    color: '#3E2723',
  },
  historySection: {
    marginBottom: 40,
  },
  timeGroup: {
    marginBottom: 24,
  },
  timeGroupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  timeGroupIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timeGroupTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3E2723',
  },
  timeGroupCount: {
    fontSize: 14,
    color: '#8B7355',
    backgroundColor: '#F5F5F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  inspectionCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#8B7355',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
    gap: 6,
  },
  locationText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3E2723',
    flex: 1,
  },
  riskBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  riskBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardBody: {
    marginBottom: 16,
  },
  structureInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  structureType: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  structureText: {
    fontSize: 14,
    color: '#5D4037',
    fontWeight: '500',
  },
  riskScore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  riskScoreText: {
    fontSize: 14,
    fontWeight: '600',
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontSize: 13,
    color: '#8B7355',
  },
  viewRecordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    backgroundColor: '#F5F5F6',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  viewRecordText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5D4037',
  },
  bottomSpacer: {
    // height: ,
  },
});

export default Inspections;