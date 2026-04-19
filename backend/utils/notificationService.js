import Notification from '../models/Notification.js';

export const sendNotification = async (user_id, title, message, type = 'info', link = null) => {
  try {
    const notification = new Notification({
      user_id,
      title,
      message,
      type,
      link
    });
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Failed to save notification', error);
  }
};
