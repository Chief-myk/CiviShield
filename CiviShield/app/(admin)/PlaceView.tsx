import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import {
  ArrowLeft,
  MapPin,
  AlertTriangle,
  CheckCircle,
  Clock,
  Calendar,
  Users,
  Flag,
  FileText,
  ChevronDown,
  X,
  BarChart3,
  PieChart,
  TrendingUp,
  Shield,
  HardHat,
  Wrench
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { CartesianChart, Bar, Line, useChartPressState } from 'victory-native';
import { Circle, useFont } from '@shopify/react-native-skia';

const { width, height } = Dimensions.get('window');

const PlaceView = () => {
  const params = useLocalSearchParams();

  // Parse received params with defaults
  const buildingData = {
    id: params.id || '1',
    buildingName: params.buildingName || 'Metro Station Block A',
    location: params.location || 'Connaught Place, Delhi',
    riskLevel: params.riskLevel || 'HIGH RISK',
    status: params.status || 'Needs Inspection',
    lastInspection: params.lastInspection || '2024-01-15',
    priority: params.priority || '1',
    trend: params.trend || 'up',
    color: params.color || '#FFEBEE',
    textColor: params.textColor || '#C62828',
  };

  // Crack data
  const crackData = {
    width: '3.2mm',
    type: 'Structural Crack',
    depth: '45mm',
    length: '2.3m',
    severity: 'Severe',
    detectionDate: '2024-01-10',
  };

  // Risk score (0-100 scale)
  const riskScore = 82;

  // Update the chart data with more realistic, fluctuating values
  const severityHistory = [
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
  ];

  const trendData = [
    { week: 'Week 1', score: 78 },
    { week: 'Week 2', score: 80 },
    { week: 'Week 3', score: 79 },
    { week: 'Week 4', score: 82 },
    { week: 'Week 5', score: 81 },
    { week: 'Week 6', score: 83 },
    { week: 'Week 7', score: 85 },
    { week: 'Week 8', score: 82 },
  ];

  // Add more detailed risk distribution
  const riskDistribution = [
    { risk: 'Critical', value: 1, color: '#8B0000' },
    { risk: 'High', value: 3, color: '#C62828' },
    { risk: 'Medium', value: 4, color: '#EF6C00' },
    { risk: 'Low', value: 6, color: '#2E7D32' },
    { risk: 'Safe', value: 5, color: '#4CAF50' },
  ];

  // Add monthly inspection data with fluctuations
  const monthlyData = [
    { day: 'Jan', inspections: 4, issues: 3 },
    { day: 'Feb', inspections: 12, issues: 5 },
    { day: 'Mar', inspections: 10, issues: 4 },
    { day: 'Apr', inspections: 15, issues: 7 },
    { day: 'May', inspections: 9, issues: 2 },
    { day: 'Jun', inspections: 5, issues: 1 },
    { day: 'Jul', inspections: 3, issues: 0 },
  ];

  const [modalVisible, setModalVisible] = useState(false);
  const [priority, setPriority] = useState('Medium');
  const [teamName, setTeamName] = useState('');
  const [deadline, setDeadline] = useState('');
  const [notes, setNotes] = useState('');

  // Calculate risk color
  const getRiskColor = () => {
    switch (buildingData.riskLevel) {
      case 'HIGH RISK':
        return '#C62828';
      case 'MEDIUM RISK':
        return '#EF6C00';
      case 'LOW RISK':
        return '#2E7D32';
      default:
        return '#795548';
    }
  };

  // Calculate risk badge background
  const getRiskBackground = () => {
    switch (buildingData.riskLevel) {
      case 'HIGH RISK':
        return '#FFEBEE';
      case 'MEDIUM RISK':
        return '#FFF3E0';
      case 'LOW RISK':
        return '#E8F5E9';
      default:
        return '#F5F5F6';
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleAssignTask = () => {
    setModalVisible(true);
  };

  const handleSubmitTask = () => {
    // Here you would typically make an API call
    Alert.alert(
      'Task Assigned',
      `Maintenance task has been assigned to ${teamName || 'selected team'} with ${priority} priority.`,
      [{ text: 'OK', onPress: () => setModalVisible(false) }]
    );
    // Reset form
    setTeamName('');
    setPriority('Medium');
    setDeadline('');
    setNotes('');
  };

  const getRecommendation = () => {
    switch (buildingData.riskLevel) {
      case 'HIGH RISK':
        return 'Immediate structural inspection required. Temporary support installation recommended within 48 hours.';
      case 'MEDIUM RISK':
        return 'Schedule detailed inspection within 7 days. Monitor crack width weekly.';
      case 'LOW RISK':
        return 'Routine maintenance scheduled. Next inspection in 3 months.';
      default:
        return 'No immediate action required.';
    }
  };

  const getUrgency = () => {
    switch (buildingData.riskLevel) {
      case 'HIGH RISK':
        return 'Immediate';
      case 'MEDIUM RISK':
        return 'Within 7 days';
      case 'LOW RISK':
        return 'Within 30 days';
      default:
        return 'Scheduled';
    }
  };

  const renderRiskScoreMeter = () => {
    const percentage = riskScore;
    const color = getRiskColor();

    return (
      <View style={styles.riskMeterContainer}>
        <View style={styles.riskMeterBackground}>
          <View
            style={[
              styles.riskMeterFill,
              { width: `${percentage}%`, backgroundColor: color }
            ]}
          />
        </View>
        <View style={styles.riskScoreLabel}>
          <Text style={[styles.riskScoreValue, { color }]}>{riskScore}</Text>
          <Text style={styles.riskScoreText}>Risk Score</Text>
        </View>
      </View>
    );
  };

  const renderPriorityDropdown = () => (
    <View style={styles.dropdownContainer}>
      <TouchableOpacity style={styles.dropdown}>
        <Text style={[
          styles.dropdownText,
          priority === 'High' ? { color: '#C62828' } :
            priority === 'Medium' ? { color: '#EF6C00' } :
              { color: '#2E7D32' }
        ]}>
          {priority}
        </Text>
        <ChevronDown size={20} color="#8B7355" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F6" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft size={24} color="#5D4037" />
          <Text style={styles.backText}>Back to Dashboard</Text>
        </TouchableOpacity>

        <View style={styles.buildingTitleContainer}>
          <Text style={styles.buildingName} numberOfLines={1}>
            {buildingData.buildingName}
          </Text>
          <Text style={styles.buildingLocation} numberOfLines={1}>
            <MapPin size={14} color="#8B7355" /> {buildingData.location}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Building Details Card */}
        <View style={styles.detailsCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleContainer}>
              <HardHat size={24} color="#8B7355" />
              <Text style={styles.cardTitle}>Building / Structure Details</Text>
            </View>
            <View style={[styles.riskBadge, { backgroundColor: getRiskBackground() }]}>
              <Text style={[styles.riskBadgeText, { color: getRiskColor() }]}>
                {buildingData.riskLevel}
              </Text>
            </View>
          </View>

          <View style={styles.detailsGrid}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Risk Score</Text>
              {renderRiskScoreMeter()}
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Crack Width</Text>
              <Text style={[styles.detailValue, styles.highlightValue]}>
                {crackData.width}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Crack Type</Text>
              <Text style={styles.detailValue}>{crackData.type}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Crack Length</Text>
              <Text style={styles.detailValue}>{crackData.length}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Last Inspection</Text>
              <View style={styles.inlineDetail}>
                <Calendar size={14} color="#8B7355" />
                <Text style={styles.detailValue}>{buildingData.lastInspection}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Inspection Status</Text>
              <View style={styles.inlineDetail}>
                {buildingData.status.includes('Inspection') ? (
                  <AlertTriangle size={14} color="#C62828" />
                ) : (
                  <CheckCircle size={14} color="#2E7D32" />
                )}
                <Text style={[
                  styles.detailValue,
                  buildingData.status.includes('Inspection') ? styles.highlightValue : {}
                ]}>
                  {buildingData.status}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Detection Date</Text>
              <Text style={styles.detailValue}>{crackData.detectionDate}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Severity</Text>
              <Text style={[styles.detailValue, styles.highlightValue]}>
                {crackData.severity}
              </Text>
            </View>
          </View>
        </View>

        {/* Recommended Action Card */}
        <View style={styles.actionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleContainer}>
              <AlertTriangle size={24} color="#C62828" />
              <Text style={styles.cardTitle}>Recommended Action</Text>
            </View>
            <View style={styles.urgencyBadge}>
              <Clock size={16} color="#FFF" />
              <Text style={styles.urgencyText}>{getUrgency()}</Text>
            </View>
          </View>

          <Text style={styles.recommendationText}>
            {getRecommendation()}
          </Text>

          <TouchableOpacity
            style={styles.assignButton}
            onPress={handleAssignTask}
          >
            <Wrench size={20} color="#FFF" />
            <Text style={styles.assignButtonText}>Assign Maintenance Task</Text>
          </TouchableOpacity>
        </View>

        {/* Analytics Section */}
        <View style={styles.analyticsSection}>
          <View style={styles.sectionHeader}>
            <BarChart3 size={24} color="#8B7355" />
            <Text style={styles.sectionTitle}>Analytics & Trends</Text>
          </View>

          {/* Crack Severity History */}
          {/* Crack Severity History */}
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <TrendingUp size={20} color="#5D4037" />
              <Text style={styles.chartTitle}>Crack Severity Trend (13 Months)</Text>
            </View>
            <View style={styles.chartContainer}>
              <View style={styles.chartPlaceholder}>
                <View style={styles.chartBars}>
                  {severityHistory.map((item, index) => {
                    // Calculate height based on value (scale to fit)
                    const barHeight = item.value * 1.2;
                    // Alternate colors for visual interest
                    const barColor = index === severityHistory.length - 1
                      ? '#C62828'  // Current month - red
                      : index % 3 === 0
                        ? '#8B7355'  // Every 3rd bar - brown
                        : '#A1887F'; // Others - lighter brown

                    return (
                      <View key={index} style={styles.chartBarContainer}>
                        <View style={styles.chartBarLabel}>
                          <Text style={styles.chartBarText}>
                            {index % 3 === 0 ? item.month.split(' ')[1] : ''}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.chartBar,
                            {
                              height: barHeight,
                              backgroundColor: barColor,
                              opacity: index === severityHistory.length - 1 ? 1 : 0.8
                            }
                          ]}
                        />
                      </View>
                    );
                  })}
                </View>
                <View style={styles.chartYAxis}>
                  <Text style={styles.axisLabel}>100</Text>
                  <Text style={styles.axisLabel}>80</Text>
                  <Text style={styles.axisLabel}>60</Text>
                  <Text style={styles.axisLabel}>40</Text>
                  <Text style={styles.axisLabel}>20</Text>
                  <Text style={styles.axisLabel}>0</Text>
                </View>
              </View>
              <View style={styles.chartStats}>
                {/* <Text style={styles.chartStat}>
        <Text style={styles.chartStatValue}>+37</Text> points increase in 1 year
      </Text> */}
                <Text style={styles.chartStat}>
                  Avg monthly increase: <Text style={styles.chartStatValue}>+2.8</Text> points
                </Text>
              </View>
            </View>
          </View>

          {/* System-Wide Risk Distribution */}
          {/* <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <PieChart size={20} color="#5D4037" />
              <Text style={styles.chartTitle}>System Risk Distribution (19 Structures)</Text>
            </View>
            <View style={styles.chartContainer}>
              <View style={styles.pieChartContainer}>
                <View style={styles.pieChart}>
                  {riskDistribution.map((item, index, array) => {
                    const total = array.reduce((sum, curr) => sum + curr.value, 0);
                    const percentage = (item.value / total) * 100;
                    const sliceSize = percentage * 3.6;

                    // Create pie slices with proper rotation
                    const startAngle = index === 0 ? 0 :
                      riskDistribution.slice(0, index).reduce((sum, curr) => sum + (curr.value / total) * 360, 0);

                    return (
                      <View
                        key={index}
                        style={[
                          styles.pieSlice,
                          {
                            backgroundColor: item.color,
                            opacity: 0.9 - (index * 0.1),
                            transform: [
                              { rotate: `${startAngle}deg` },
                              { scale: 0.9 + (percentage / 200) }
                            ],
                          }
                        ]}
                      />
                    );
                  })}
                </View>
                <View style={styles.pieLegend}>
                  {riskDistribution.map((item, index) => (
                    <View key={index} style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                      <Text style={styles.legendText}>
                        {item.risk}: {item.value} ({Math.round((item.value / 19) * 100)}%)
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View> */}

          {/* Weekly Inspection Activity */}
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Calendar size={20} color="#5D4037" />
              <Text style={styles.chartTitle}>Monthly Inspection Activity</Text>
            </View>
            <View style={styles.chartContainer}>
              <View style={styles.doubleBarChart}>
                {monthlyData.map((item, index) => (
                  <View key={index} style={styles.doubleBarGroup}>
                    <View style={styles.doubleBarContainer}>
                      <View style={styles.barLabel}>
                        <Text style={styles.barLabelText}>{item.day}</Text>
                      </View>
                      <View style={styles.doubleBars}>
                        <View style={[styles.doubleBar, styles.inspectionBar, { height: item.inspections * 8 }]}>
                          <Text style={styles.barValue}>{item.inspections}</Text>
                        </View>
                        <View style={[styles.doubleBar, styles.issueBar, { height: item.issues * 12 }]}>
                          <Text style={styles.barValue}>{item.issues}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
              <View style={styles.chartLegend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#8B7355' }]} />
                  <Text style={styles.legendText}>Inspections</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#C62828' }]} />
                  <Text style={styles.legendText}>Issues Found</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Assign Task Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Assign Maintenance Task</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={24} color="#8B7355" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <Text style={styles.modalBuildingInfo}>
                For: <Text style={styles.modalBuildingName}>{buildingData.buildingName}</Text>
              </Text>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  <Users size={16} color="#5D4037" /> Team Name
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter team name"
                  value={teamName}
                  onChangeText={setTeamName}
                  placeholderTextColor="#A1887F"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  <Flag size={16} color="#5D4037" /> Priority Level
                </Text>
                {renderPriorityDropdown()}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  <Calendar size={16} color="#5D4037" /> Deadline
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="YYYY-MM-DD"
                  value={deadline}
                  onChangeText={setDeadline}
                  placeholderTextColor="#A1887F"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  <FileText size={16} color="#5D4037" /> Notes
                </Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Add additional instructions or notes..."
                  value={notes}
                  onChangeText={setNotes}
                  multiline={true}
                  numberOfLines={4}
                  placeholderTextColor="#A1887F"
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmitTask}
              >
                <Text style={styles.submitButtonText}>Assign Task</Text>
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
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFF',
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
    marginRight: 20,
  },
  backText: {
    fontSize: 14,
    color: '#5D4037',
    marginLeft: 8,
    fontWeight: '500',
  },
  buildingTitleContainer: {
    flex: 1,
  },
  buildingName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3E2723',
    marginBottom: 2,
  },
  buildingLocation: {
    fontSize: 12,
    color: '#8B7355',
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  detailsCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    gap: 8,
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',

    flex: 1,

  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3E2723',
    marginLeft: 10,
  },
  riskBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 10,
  },
  riskBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -10,
  },
  detailRow: {
    width: '50%',
    paddingHorizontal: 10,
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 12,
    color: '#8B7355',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: '#3E2723',
    fontWeight: '500',
  },
  highlightValue: {
    color: '#C62828',
    fontWeight: '600',
  },
  inlineDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  riskMeterContainer: {
    marginTop: 4,
  },
  riskMeterBackground: {
    height: 8,
    backgroundColor: '#F5F5F6',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  riskMeterFill: {
    height: '100%',
    borderRadius: 4,
  },
  riskScoreLabel: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  riskScoreValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  riskScoreText: {
    fontSize: 12,
    color: '#795548',
    fontWeight: '500',
  },
  actionCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#C62828',
  },
  urgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C62828',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  urgencyText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '600',
  },
  recommendationText: {
    fontSize: 15,
    color: '#3E2723',
    lineHeight: 22,
    marginBottom: 20,
  },
  assignButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B7355',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    gap: 10,
    shadowColor: '#8B7355',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  assignButtonText: {
    fontSize: 16,
    color: '#FFF',
    fontWeight: '600',
  },
  analyticsSection: {
    marginBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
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
    shadowRadius: 4,
    elevation: 2,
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
    minHeight: 200,
  },
  chartPlaceholder: {
    flexDirection: 'row',
    height: 180,
    paddingHorizontal: 10,
  },
  chartBars: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingBottom: 30,
  },
  chartBarContainer: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  chartBarLabel: {
    marginBottom: 8,
  },
  chartBarText: {
    fontSize: 11,
    color: '#795548',
    fontWeight: '500',
  },
  chartBar: {
    width: 24,
    borderRadius: 4,
  },
  chartYAxis: {
    width: 30,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingBottom: 30,
  },
  axisLabel: {
    fontSize: 10,
    color: '#8B7355',
  },
  pieChartContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  pieChart: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#F5F5F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 30,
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
  legendText: {
    fontSize: 14,
    color: '#3E2723',
    fontWeight: '500',
  },
  lineChartContainer: {
    height: 150,
    paddingHorizontal: 20,
    paddingVertical: 20,
    position: 'relative',
  },
  lineSegment: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    left: 20,
    right: 20,
    top: 0,
    bottom: 0,
  },
  dataPoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#8B7355',
    position: 'absolute',
    top: '50%',
    marginTop: -4,
  },
  line: {
    height: 2,
    backgroundColor: '#8B7355',
    opacity: 0.5,
    flex: 1,
    marginHorizontal: 10,
  },
  lineChartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 100,
  },
  lineChartLabel: {
    fontSize: 11,
    color: '#795548',
    fontWeight: '500',
  },
  trendStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F6',
  },
  trendStat: {
    fontSize: 14,
    color: '#795548',
  },
  trendStatValue: {
    fontWeight: '700',
    color: '#3E2723',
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
    maxHeight: '80%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F6',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#3E2723',
  },
  modalBody: {
    maxHeight: height * 0.5,
    padding: 20,
  },
  modalBuildingInfo: {
    fontSize: 14,
    color: '#795548',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F6',
  },
  modalBuildingName: {
    fontWeight: '600',
    color: '#3E2723',
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 14,
    color: '#5D4037',
    fontWeight: '600',
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  textInput: {
    backgroundColor: '#F5F5F6',
    borderRadius: 8,
    padding: 14,
    fontSize: 15,
    color: '#3E2723',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  dropdownContainer: {
    marginTop: 4,
  },
  dropdown: {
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
    fontWeight: '500',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F6',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#F5F5F6',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#795548',
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#8B7355',
    shadowColor: '#8B7355',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  submitButtonText: {
    fontSize: 16,
    color: '#FFF',
    fontWeight: '600',
  },
  chartStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F6',
  },
  chartStat: {
    fontSize: 13,
    color: '#795548',
  },
  chartStatValue: {
    fontWeight: '700',
    color: '#3E2723',
  },
  pieSlice: {
    width: 150,
    height: 150,
    borderRadius: 75,
    position: 'absolute',
  },
  lineChart: {
    width: '100%',
    height: 150,
    position: 'relative',
  },
  trendLine: {
    position: 'absolute',
    height: 2,
    transformOrigin: '0 0',
  },
  trendPoint: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ translateX: -12 }, { translateY: -12 }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  trendPointText: {
    fontSize: 10,
    color: '#FFF',
    fontWeight: '600',
  },
  doubleBarChart: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    height: 200,
    paddingBottom: 30,
  },
  doubleBarGroup: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  doubleBarContainer: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barLabel: {
    marginBottom: 8,
  },
  barLabelText: {
    fontSize: 11,
    color: '#795548',
    fontWeight: '500',
  },
  doubleBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    marginBottom: 4,
  },
  doubleBar: {
    width: 16,
    borderRadius: 4,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 4,
  },
  inspectionBar: {
    backgroundColor: '#8B7355',
  },
  issueBar: {
    backgroundColor: '#C62828',
  },
  barValue: {
    fontSize: 9,
    color: '#FFF',
    fontWeight: '600',
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F6',
  },
});

export default PlaceView;