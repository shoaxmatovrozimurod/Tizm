import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';
import { supabase } from './supabase';

const INSTALLATION_KEY = 'hozirki_installation_id';

export async function trackInstallation() {
  if (!supabase) return;

  try {
    // const consent = await AsyncStorage.getItem(
    //   'hozirkku-analytics-consent'
    // );

    // if (consent !== 'true') return;
    let installationId = await AsyncStorage.getItem(
      INSTALLATION_KEY
    );

    if (!installationId) {
      installationId = Crypto.randomUUID();

      await AsyncStorage.setItem(
        INSTALLATION_KEY,
        installationId
      );
    }

    const { error } = await supabase.rpc(
      'track_installation',
      {
        p_installation_id: installationId,
        p_platform: Platform.OS,
        p_app_version:
          Constants.expoConfig?.version ?? '1.0.0',
      }
    );

    if (error) {
      console.log('Analytics:', error.message);
    }
  } catch (error) {
    console.log('Analytics:', error);
  }
}