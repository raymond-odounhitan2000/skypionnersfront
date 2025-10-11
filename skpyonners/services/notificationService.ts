import type { LocationData, AppNotification } from '../types';
import { groqService, NotificationContext } from './groqService';

export class NotificationService {
  private static instance: NotificationService;
  private previousAQIData: Map<string, number> = new Map();
  private notificationCallbacks: ((notification: AppNotification) => void)[] = [];
  private notificationId = 1000;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // Demander la permission pour les notifications du navigateur
  async requestPermission(): Promise<boolean> {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  }

  // S'abonner aux notifications
  subscribe(callback: (notification: AppNotification) => void) {
    this.notificationCallbacks.push(callback);
  }

  // Se désabonner
  unsubscribe(callback: (notification: AppNotification) => void) {
    this.notificationCallbacks = this.notificationCallbacks.filter(cb => cb !== callback);
  }

  // Envoyer une notification
  private sendNotification(notification: AppNotification) {
    // Notification dans l'app
    this.notificationCallbacks.forEach(callback => callback(notification));

    // Notification du navigateur
    if ('Notification' in window && Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        tag: `aqi-${notification.id}`,
        requireInteraction: notification.title.includes('Alerte'),
      });

      // Auto-fermer après 10 secondes
      setTimeout(() => {
        browserNotification.close();
      }, 10000);
    }
  }

  // Analyser les changements d'AQI et générer des notifications
  checkAQIChanges(locations: LocationData[]) {
    locations.forEach(location => {
      const previousAQI = this.previousAQIData.get(location.id);
      const currentAQI = location.currentAQI;

      if (previousAQI !== undefined) {
        // Changement significatif (±10 points)
        const change = currentAQI - previousAQI;
        if (Math.abs(change) >= 10) {
          this.createAQIChangeNotification(location, previousAQI, currentAQI, change);
        }

        // Seuils critiques
        this.checkCriticalThresholds(location, previousAQI, currentAQI);
      }

      // Mettre à jour les données précédentes
      this.previousAQIData.set(location.id, currentAQI);
    });
  }

  // Notification de changement d'AQI
  private async createAQIChangeNotification(location: LocationData, previousAQI: number, currentAQI: number, change: number) {
    const isImprovement = change < 0;
    const eventType = isImprovement ? 'AQI_IMPROVEMENT' : 'AQI_DETERIORATION';

    const context: NotificationContext = {
      eventType,
      locationName: location.name,
      currentAQI,
      previousAQI,
    };

    const aiNotification = await groqService.generateNotification(context);

    const notification: AppNotification = {
      id: this.notificationId++,
      title: aiNotification?.title || (isImprovement ? `📈 Amélioration à ${location.name}` : `📉 Dégradation à ${location.name}`),
      message: aiNotification?.message || `AQI: ${previousAQI} → ${currentAQI} (${change > 0 ? '+' : ''}${change} points)`,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type: isImprovement ? 'improvement' : 'warning'
    };

    this.sendNotification(notification);
  }

  // Vérifier les seuils critiques
  private async checkCriticalThresholds(location: LocationData, previousAQI: number, currentAQI: number) {
    // Passage en zone dangereuse (AQI > 150)
    if (previousAQI <= 150 && currentAQI > 150) {
      const context: NotificationContext = {
        eventType: 'CRITICAL_ALERT',
        locationName: location.name,
        currentAQI,
        dominantPollutant: location.dominantPollutant,
      };
      const aiNotification = await groqService.generateNotification(context);

      const notification: AppNotification = {
        id: this.notificationId++,
        title: aiNotification?.title || `🚨 Alerte Qualité d'Air - ${location.name}`,
        message: aiNotification?.message || `AQI maintenant à ${currentAQI} (Mauvais pour la santé). Limitez les activités extérieures.`,
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        read: false,
        type: 'critical'
      };
      this.sendNotification(notification);
    }

    // Retour en zone sûre (AQI <= 100)
    if (previousAQI > 100 && currentAQI <= 100) {
      const context: NotificationContext = {
        eventType: 'RETURN_TO_SAFE',
        locationName: location.name,
        currentAQI,
      };
      const aiNotification = await groqService.generateNotification(context);

      const notification: AppNotification = {
        id: this.notificationId++,
        title: aiNotification?.title || `✅ Qualité d'Air Améliorée - ${location.name}`,
        message: aiNotification?.message || `AQI maintenant à ${currentAQI} (Acceptable). Vous pouvez reprendre vos activités normales.`,
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        read: false,
        type: 'good_news'
      };
      this.sendNotification(notification);
    }
  }

  // Notification météo extrême
  checkWeatherAlerts(locations: LocationData[]) {
    locations.forEach(async location => {
      const { temperature, windSpeed } = location.weather;

      // Température extrême
      if (temperature > 35 || temperature < -10) {
        const context: NotificationContext = {
          eventType: 'EXTREME_TEMP',
          locationName: location.name,
          temperature,
        };
        const aiNotification = await groqService.generateNotification(context);
        const notification: AppNotification = {
          id: this.notificationId++,
          title: aiNotification?.title || `🌡️ Alerte Température - ${location.name}`,
          message: aiNotification?.message || `Température extrême: ${temperature}°C. Prenez des précautions.`,
          timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
          read: false,
          type: 'weather_alert'
        };
        this.sendNotification(notification);
      }

      // Vent fort
      if (windSpeed > 50) {
        const context: NotificationContext = {
          eventType: 'STRONG_WIND',
          locationName: location.name,
          windSpeed,
        };
        const aiNotification = await groqService.generateNotification(context);
        const notification: AppNotification = {
          id: this.notificationId++,
          title: aiNotification?.title || `💨 Alerte Vent Fort - ${location.name}`,
          message: aiNotification?.message || `Vent à ${windSpeed} km/h. Soyez prudent en extérieur.`,
          timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
          read: false,
          type: 'weather_alert'
        };
        this.sendNotification(notification);
      }
    });
  }

  // Notification de recommandation personnalisée
  generateHealthRecommendations(locations: LocationData[], userHealthConditions: string[]) {
    if (userHealthConditions.length === 0) return;

    locations.forEach(async location => {
      if (location.currentAQI > 100) { // Only notify if AQI is moderate or worse
        const context: NotificationContext = {
          eventType: 'HEALTH_RECOMMENDATION',
          locationName: location.name,
          currentAQI: location.currentAQI,
          userHealthConditions,
          dominantPollutant: location.dominantPollutant,
        };
        const aiNotification = await groqService.generateNotification(context);

        const notification: AppNotification = {
          id: this.notificationId++,
          title: aiNotification?.title || `🫁 Recommandation Santé - ${location.name}`,
          message: aiNotification?.message || `AQI à ${location.currentAQI}. En tant que personne avec des conditions de santé, soyez prudent.`,
          timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
          read: false,
          type: 'health_recommendation'
        };
        this.sendNotification(notification);
      }
    });
  }

  // Notification de prévision
  generateForecastAlerts(locations: LocationData[]) {
    locations.forEach(async location => {
      const forecast = location.forecast;
      if (forecast && forecast.length > 0) {
        const currentAQI = location.currentAQI;
        const futureAQI = forecast.slice(1, 6).reduce((sum, f) => sum + f.aqi, 0) / 5;
        
        if (futureAQI > currentAQI + 20) {
          const context: NotificationContext = {
            eventType: 'FORECAST_DETERIORATION',
            locationName: location.name,
            currentAQI,
            dominantPollutant: location.dominantPollutant,
          };
          const aiNotification = await groqService.generateNotification(context);

          const notification: AppNotification = {
            id: this.notificationId++,
            title: aiNotification?.title || `📊 Prévision Qualité d'Air - ${location.name}`,
            message: aiNotification?.message || `Dégradation prévue: AQI pourrait atteindre ${Math.round(futureAQI)} dans les prochaines heures.`,
            timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
            read: false,
            type: 'forecast'
          };
          this.sendNotification(notification);
        }
      }
    });
  }

  // Nettoyer les anciennes données (appeler périodiquement)
  cleanup() {
    // Garder seulement les 50 dernières villes
    if (this.previousAQIData.size > 50) {
      const entries = Array.from(this.previousAQIData.entries());
      this.previousAQIData.clear();
      entries.slice(-50).forEach(([key, value]) => {
        this.previousAQIData.set(key, value);
      });
    }
  }
}

// Export de l'instance singleton
export const notificationService = NotificationService.getInstance();
