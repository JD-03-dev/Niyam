module.exports = {
  expo: {
    name: 'Habit Tracker',
    slug: 'habit-tracker',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'dark',
    newArchEnabled: true,
    scheme: 'habittracker',
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#0F0F14',
    },
    ios: {
      supportsTablet: false,
      bundleIdentifier: 'com.habittracker.app',
    },
    android: {
      package: 'com.habittracker.app',
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#0F0F14',
      },
      edgeToEdgeEnabled: true,
      permissions: ['RECEIVE_BOOT_COMPLETED', 'VIBRATE'],
    },
    web: {
      bundler: 'metro',
      favicon: './assets/favicon.png',
    },
    plugins: [
      'expo-router',
      'expo-font',
      [
        'expo-dev-client',
        {
          launchModeExperimental: 'launcher',
        },
      ],
      [
        'react-native-android-widget',
        {
          widgets: [
            {
              name: 'HabitTileWidget',
              label: 'Habit Tile',
              description: 'Track a single habit from your home screen',
              minWidth: '110dp',
              minHeight: '110dp',
              targetCellWidth: 1,
              targetCellHeight: 2,
              previewImage: './assets/widget-tile-preview.png',
              widgetFeatures: ['WIDGET_FEATURE_RECONFIGURABLE'],
            },
            {
              name: 'HabitGridWidget',
              label: 'Habit Grid',
              description: 'See all your habits at a glance',
              minWidth: '320dp',
              minHeight: '220dp',
              targetCellWidth: 4,
              targetCellHeight: 3,
              previewImage: './assets/widget-grid-preview.png',
            },
          ],
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
  },
};
