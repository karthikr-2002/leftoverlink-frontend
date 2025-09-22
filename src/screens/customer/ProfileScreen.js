import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, List, Divider } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout }
      ]
    );
  };

  const menuItems = [
    {
      title: 'Order History',
      subtitle: 'View your past orders',
      icon: 'receipt-outline',
      onPress: () => navigation.navigate('OrdersStack'),
    },
    {
      title: 'Wallet',
      subtitle: 'Manage your wallet balance',
      icon: 'wallet-outline',
      onPress: () => navigation.navigate('WalletStack'),
    },
    {
      title: 'Notifications',
      subtitle: 'Manage notification preferences',
      icon: 'notifications-outline',
      onPress: () => {
        // TODO: Implement notifications screen
        Alert.alert('Coming Soon', 'Notifications feature will be available soon!');
      },
    },
    {
      title: 'Help & Support',
      subtitle: 'Get help and contact support',
      icon: 'help-circle-outline',
      onPress: () => {
        // TODO: Implement help screen
        Alert.alert('Coming Soon', 'Help & Support feature will be available soon!');
      },
    },
    {
      title: 'About',
      subtitle: 'App version and information',
      icon: 'information-circle-outline',
      onPress: () => {
        Alert.alert(
          'About LeftoverLink',
          'Version 1.0.0\n\nConnecting Food, Connecting Hearts\n\nA platform to reduce food waste and connect communities through leftover food sharing.',
          [{ text: 'OK' }]
        );
      },
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Profile Header */}
        <Card style={styles.profileCard} elevation={4}>
          <Card.Content style={styles.profileContent}>
            <View style={styles.avatarContainer}>
              <Ionicons name="person-circle" size={80} color="#2E7D32" />
            </View>
            <Title style={styles.userName}>{user?.username || 'Customer'}</Title>
            <Paragraph style={styles.userType}>
              {user?.user_type === 'customer' ? 'Customer' : 'User'}
            </Paragraph>
          </Card.Content>
        </Card>

        {/* Menu Items */}
        <Card style={styles.menuCard} elevation={2}>
          <Card.Content>
            {menuItems.map((item, index) => (
              <View key={index}>
                <List.Item
                  title={item.title}
                  description={item.subtitle}
                  left={(props) => (
                    <List.Icon
                      {...props}
                      icon={() => <Ionicons name={item.icon} size={24} color="#2E7D32" />}
                    />
                  )}
                  right={(props) => (
                    <List.Icon
                      {...props}
                      icon={() => <Ionicons name="chevron-forward" size={20} color="#ccc" />}
                    />
                  )}
                  onPress={item.onPress}
                  style={styles.menuItem}
                />
                {index < menuItems.length - 1 && <Divider />}
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Logout Button */}
        <Button
          mode="outlined"
          onPress={handleLogout}
          style={styles.logoutButton}
          contentStyle={styles.logoutButtonContent}
          icon={() => <Ionicons name="log-out-outline" size={20} color="#d32f2f" />}
        >
          Logout
        </Button>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>
            LeftoverLink v1.0.0
          </Text>
          <Text style={styles.appInfoText}>
            Made with ❤️ for reducing food waste
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  profileCard: {
    marginBottom: 16,
    borderRadius: 12,
  },
  profileContent: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 4,
  },
  userType: {
    fontSize: 16,
    color: '#666',
  },
  menuCard: {
    marginBottom: 16,
    borderRadius: 8,
  },
  menuItem: {
    paddingVertical: 8,
  },
  logoutButton: {
    borderColor: '#d32f2f',
    borderRadius: 8,
    marginBottom: 24,
  },
  logoutButtonContent: {
    paddingVertical: 8,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  appInfoText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
});

export default ProfileScreen;
