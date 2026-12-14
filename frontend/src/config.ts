import { Platform } from 'react-native';

// Android Emulator maps host localhost to 10.0.2.2; iOS Simulator uses localhost.
// For a physical device, replace with your Mac's LAN IP (e.g. http://192.168.1.x:5001).
const HOST = Platform.OS === 'android' ? 'http://10.0.2.2:5001' : 'http://localhost:5001';

export const API_BASE = `${HOST}/api`;
export const SOCKET_URL = HOST;
