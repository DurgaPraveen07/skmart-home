export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface Device {
  _id: string;
  userId: string;
  name: string;
  type: 'light' | 'fan' | 'switch' | 'plug' | 'sensor';
  roomId?: string;
  status: {
    isOnline: boolean;
    state: boolean;
    lastSeen: Date;
  };
  macAddress?: string;
}

export interface Room {
  _id: string;
  userId: string;
  name: string;
  icon?: string;
}

export interface AuthResponse {
  _id: string;
  name: string;
  email: string;
  token: string;
}

export interface MQTTMessage {
  action?: 'turn_on' | 'turn_off' | 'toggleDevice';
  state?: boolean;
  deviceId?: string;
  isOnline?: boolean;
  lastSeen?: string;
}
