import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import { 
  X, 
  AlertTriangle, 
  BarChart3, 
  Clock, 
  Shield,
  ChevronRight,
  Bell,
} from 'lucide-react-native';

const NotificationModal = ({ visible, onClose }) => {
  // Notification data
  const notifications = [
    {
      id: '1',
      type: 'high-priority',
      icon: AlertTriangle,
      title: 'High-Risk Alert Detected',
      description: 'A high-risk crack was detected at Metro Station Block A. Immediate inspection required.',
      timestamp: 'Today · 10:42 AM',
      color: '#C62828',
      backgroundColor: '#FFEBEE',
      read: false,
    },
    {
      id: '2',
      type: 'informational',
      icon: BarChart3,
      title: 'Inspection Report Generated',
      description: 'AI analysis completed for Flyover Junction 7. Report is ready to view.',
      timestamp: 'Yesterday · 6:15 PM',
      color: '#EF6C00',
      backgroundColor: '#FFF3E0',
      read: true,
    },
  ];

  const handleNotificationPress = (notification) => {
    // Handle notification tap
    console.log('Notification pressed:', notification.id);
  };

  return (
    <Modal
      animationType="fade"
    //   transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Animated.View style={styles.modalContainer}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <View style={styles.headerLeft}>
              <View style={styles.titleContainer}>
                <Bell size={24} color="#D7CCC8" />
                <Text style={styles.modalTitle}>Notifications</Text>
              </View>
              <View style={styles.notificationCount}>
                <Text style={styles.countText}>2</Text>
              </View>
            </View>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={onClose}
              hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
            >
              <X size={24} color="#A1887F" />
            </TouchableOpacity>
          </View>

          {/* Notification List */}
          <ScrollView 
            style={styles.notificationList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          >
            {notifications.map((notification, index) => (
              <React.Fragment key={notification.id}>
                <TouchableOpacity
                  style={[
                    styles.notificationCard,
                    { backgroundColor: notification.backgroundColor },
                    !notification.read && styles.notificationCardUnread,
                  ]}
                  onPress={() => handleNotificationPress(notification)}
                  activeOpacity={0.7}
                >
                  {/* Icon Container */}
                  <View style={[styles.iconContainer, { backgroundColor: notification.color + '20' }]}>
                    <notification.icon size={20} color={notification.color} />
                  </View>

                  {/* Notification Content */}
                  <View style={styles.notificationContent}>
                    <View style={styles.notificationHeader}>
                      <Text style={[styles.notificationTitle, { color: notification.color }]}>
                        {notification.title}
                      </Text>
                      {!notification.read && (
                        <View style={styles.unreadIndicator} />
                      )}
                    </View>
                    
                    <Text style={styles.notificationDescription}>
                      {notification.description}
                    </Text>

                    <View style={styles.notificationFooter}>
                      <View style={styles.timestamp}>
                        <Clock size={12} color="#8B7355" />
                        <Text style={styles.timestampText}>{notification.timestamp}</Text>
                      </View>
                      
                      {/* {notification.type === 'high-priority' && (
                        <View style={[styles.priorityBadge, { backgroundColor: notification.color }]}>
                          <Text style={styles.priorityText}>HIGH PRIORITY</Text>
                        </View>
                      )} */}
                    </View>
                  </View>

                  <ChevronRight size={16} color="#8B7355" />
                </TouchableOpacity>

                {/* Divider */}
                {index < notifications.length - 1 && (
                  <View style={styles.divider} />
                )}
              </React.Fragment>
            ))}
          </ScrollView>

          {/* Action Footer */}
          <View style={styles.modalFooter}>
            <TouchableOpacity 
              style={styles.markAllButton}
              onPress={() => console.log('Mark all as read')}
            >
              <Text style={styles.markAllText}>Mark All as Read</Text>
            </TouchableOpacity>
            <View style={styles.footerSpacer} />
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => console.log('View all notifications')}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <ChevronRight size={14} color="#8B7355" />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: '#3E2723',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
    borderWidth: 1,
    borderColor: '#5D4037',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
    backgroundColor: '#3E2723',
    borderBottomWidth: 1,
    borderBottomColor: '#5D4037',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#D7CCC8',
    letterSpacing: 0.5,
  },
  notificationCount: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#C62828',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFF',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#5D4037',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationList: {
    maxHeight: 400,
  },
  listContent: {
    padding: 24,
    paddingTop: 16,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 12,
  },
  notificationCardUnread: {
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  notificationContent: {
    flex: 1,
    marginRight: 12,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#C62828',
  },
  notificationDescription: {
    fontSize: 14,
    color: '#D7CCC8',
    lineHeight: 20,
    marginBottom: 8,
  },
  notificationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timestamp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timestampText: {
    fontSize: 12,
    color: '#A1887F',
    fontWeight: '500',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 12,
    marginHorizontal: 16,
  },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#5D4037',
    backgroundColor: '#3E2723',
  },
  markAllButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  markAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D7CCC8',
  },
  footerSpacer: {
    flex: 1,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#8B7355',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
});

export default NotificationModal;