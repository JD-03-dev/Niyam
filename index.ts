import 'expo-router/entry';
import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { widgetTaskHandler } from './src/widgets/widget-task-handler';

// Register the widget task handler BEFORE the app loads.
// This is critical - Android calls this handler in a headless JS context
// whenever the widget needs to be drawn or updated.
registerWidgetTaskHandler(widgetTaskHandler);
