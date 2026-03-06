import 'package:flutter/material.dart';

class AppNotification {
  final String id;
  final String title;
  final String body;
  final String type; // 'success', 'info', 'warning', 'error'
  final IconData icon;
  final DateTime createdAt;
  bool isRead;

  AppNotification({
    required this.id,
    required this.title,
    required this.body,
    required this.type,
    required this.icon,
    DateTime? createdAt,
    this.isRead = false,
  }) : createdAt = createdAt ?? DateTime.now();
}

class NotificationProvider with ChangeNotifier {
  final List<AppNotification> _notifications = [];

  List<AppNotification> get notifications => List.unmodifiable(_notifications);
  int get unreadCount => _notifications.where((n) => !n.isRead).length;
  bool get hasUnread => unreadCount > 0;

  void add({
    required String title,
    required String body,
    String type = 'info',
    IconData? icon,
  }) {
    final IconData resolvedIcon;
    if (icon != null) {
      resolvedIcon = icon;
    } else {
      switch (type) {
        case 'success':
          resolvedIcon = Icons.check_circle_outline_rounded;
          break;
        case 'warning':
          resolvedIcon = Icons.warning_amber_rounded;
          break;
        case 'error':
          resolvedIcon = Icons.error_outline_rounded;
          break;
        default:
          resolvedIcon = Icons.notifications_outlined;
      }
    }

    _notifications.insert(
        0,
        AppNotification(
          id: DateTime.now().millisecondsSinceEpoch.toString(),
          title: title,
          body: body,
          type: type,
          icon: resolvedIcon,
        ));

    // Only keep last 50
    if (_notifications.length > 50) {
      _notifications.removeRange(50, _notifications.length);
    }
    notifyListeners();
  }

  void markRead(String id) {
    final n = _notifications.firstWhere((n) => n.id == id,
        orElse: () => throw Exception('Not found'));
    n.isRead = true;
    notifyListeners();
  }

  void markAllRead() {
    for (final n in _notifications) {
      n.isRead = true;
    }
    notifyListeners();
  }

  void remove(String id) {
    _notifications.removeWhere((n) => n.id == id);
    notifyListeners();
  }

  void clear() {
    _notifications.clear();
    notifyListeners();
  }

  // Convenience methods for common events
  void notifyBookingSuccess(String orderCode) => add(
        title: '🎫 Booking Berhasil!',
        body: 'Order $orderCode telah dikonfirmasi.',
        type: 'success',
      );

  void notifyNewFilm(String filmTitle) => add(
        title: '🎬 Film Baru Ditambahkan',
        body: '"$filmTitle" sekarang tersedia.',
        type: 'info',
        icon: Icons.movie_creation_outlined,
      );

  void notifyFoodAdded(String foodName) => add(
        title: '🍔 Menu Baru',
        body: '"$foodName" telah ditambahkan ke menu.',
        type: 'info',
        icon: Icons.lunch_dining_outlined,
      );

  void notifyLoginSuccess(String name) => add(
        title: '👋 Selamat datang, $name!',
        body: 'Anda berhasil login.',
        type: 'success',
      );
}
