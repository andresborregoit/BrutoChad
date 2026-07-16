jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
}));

const Notifications = require('expo-notifications');
const { enviarNotificacion } = require('../src/services/notifications');

describe('notifications service', () => {
  beforeEach(() => {
    Notifications.requestPermissionsAsync.mockReset();
    Notifications.scheduleNotificationAsync.mockReset();
  });

  it('uses the current Expo notification display flags', async () => {
    const handler = Notifications.setNotificationHandler.mock.calls[0][0];

    await expect(handler.handleNotification()).resolves.toEqual({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    });
  });

  it('does not schedule a notification without permission', async () => {
    Notifications.requestPermissionsAsync.mockResolvedValueOnce({ status: 'denied' });

    await enviarNotificacion('Titulo', 'Cuerpo');

    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('schedules a local notification when permission is granted', async () => {
    Notifications.requestPermissionsAsync.mockResolvedValueOnce({ status: 'granted' });

    await enviarNotificacion('Titulo', 'Cuerpo');

    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith({
      content: { title: 'Titulo', body: 'Cuerpo' },
      trigger: null,
    });
  });
});
