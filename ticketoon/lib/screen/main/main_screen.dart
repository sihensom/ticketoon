import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../home/home_screen.dart';
import '../order/food_selection_screen.dart';
import '../profile/profile_screen.dart';
import '../customer/customer_home_screen.dart';
import '../customer/customer_order_history_screen.dart';
import '../kasir/notifications_screen.dart';
import '../../providers/notification_provider.dart';
import '../../providers/auth_provider.dart';

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  int _currentIndex = 1;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final auth = context.read<AuthProvider>();
      final notif = context.read<NotificationProvider>();
      if (auth.user != null) {
        notif.notifyLoginSuccess(auth.user!.name.split(' ').first);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final role = auth.role;

    if (role == 'pelanggan') {
      return _buildPelangganNavigation();
    } else {
      return _buildKasirNavigation();
    }
  }

  Widget _buildPelangganNavigation() {
    return Scaffold(
      backgroundColor: const Color(0xFF141414),
      body: IndexedStack(
        index: _currentIndex,
        children: const [
          CustomerHomeScreen(),
          CustomerOrderHistoryScreen(),
          ProfileScreen(),
        ],
      ),
      bottomNavigationBar: _buildPelangganBottomNav(),
    );
  }

  Widget _buildKasirNavigation() {
    return Scaffold(
      backgroundColor: const Color(0xFF141414),
      body: IndexedStack(
        index: _currentIndex,
        children: const [
          ProfileScreen(),
          HomeScreen(),
          FoodSelectionScreen(isStandalone: true),
        ],
      ),
      bottomNavigationBar: _buildCustomBottomNav(),
    );
  }

  Widget _buildPelangganBottomNav() {
    return Container(
      decoration: const BoxDecoration(
        color: Color(0xFF1C1A1A),
        border: Border(top: BorderSide(color: Color(0xFF2A2A2A), width: 1)),
      ),
      padding: const EdgeInsets.only(bottom: 20, top: 10),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
        children: [
          _buildNavItem(icon: Icons.home_outlined, label: 'HOME', index: 0),
          _buildNavItem(
              icon: Icons.history_outlined, label: 'HISTORY', index: 1),
          _buildNavItem(icon: Icons.person_outline, label: 'PROFILE', index: 2),
        ],
      ),
    );
  }

  Widget _buildCustomBottomNav() {
    return Container(
      decoration: const BoxDecoration(
        color: Color(0xFF1C1A1A),
        border: Border(top: BorderSide(color: Color(0xFF2A2A2A), width: 1)),
      ),
      padding: const EdgeInsets.only(bottom: 20, top: 10),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
        children: [
          _buildNavItem(icon: Icons.person_outline, label: 'PROFILE', index: 0),
          _buildCenterNavItem(),
          _buildNavItem(
              icon: Icons.lunch_dining_outlined, label: 'FOODS', index: 2),
        ],
      ),
    );
  }

  Widget _buildNavItem(
      {required IconData icon, required String label, required int index}) {
    final isSelected = _currentIndex == index;
    final color = isSelected ? Colors.white : Colors.white54;
    return GestureDetector(
      onTap: () => setState(() => _currentIndex = index),
      behavior: HitTestBehavior.opaque,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, color: color, size: 28),
          const SizedBox(height: 4),
          Text(label,
              style: TextStyle(
                  color: color,
                  fontSize: 10,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 1.2)),
        ],
      ),
    );
  }

  Widget _buildCenterNavItem() {
    final isSelected = _currentIndex == 1;
    return GestureDetector(
      onTap: () => setState(() => _currentIndex = 1),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFFE63946),
              shape: BoxShape.circle,
              boxShadow: isSelected
                  ? [
                      BoxShadow(
                          color: const Color(0xFFE63946).withValues(alpha: 0.4),
                          blurRadius: 12,
                          spreadRadius: 2)
                    ]
                  : null,
            ),
            child: const Icon(Icons.movie_creation_outlined,
                color: Colors.white, size: 28),
          ),
          const SizedBox(height: 4),
          const Text('MOVIES',
              style: TextStyle(
                  color: Colors.white,
                  fontSize: 10,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 1.2)),
        ],
      ),
    );
  }
}

// ─── NOTIFICATION PANEL ───
class NotificationPanel extends StatelessWidget {
  const NotificationPanel({super.key});

  Color _typeColor(String type) {
    switch (type) {
      case 'success':
        return Colors.green;
      case 'warning':
        return Colors.orange;
      case 'error':
        return Colors.red;
      default:
        return const Color(0xFF457b9d);
    }
  }

  String _timeAgo(DateTime dt) {
    final diff = DateTime.now().difference(dt);
    if (diff.inSeconds < 60) return 'Baru saja';
    if (diff.inMinutes < 60) return '${diff.inMinutes}m lalu';
    if (diff.inHours < 24) return '${diff.inHours}j lalu';
    return '${diff.inDays}h lalu';
  }

  @override
  Widget build(BuildContext context) {
    return Consumer<NotificationProvider>(
      builder: (ctx, notif, _) {
        return Container(
          height: MediaQuery.of(context).size.height * 0.7,
          decoration: const BoxDecoration(
            color: Color(0xFF1A1A1A),
            borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: Column(
            children: [
              // Handle
              Center(
                child: Container(
                  margin: const EdgeInsets.only(top: 12),
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: Colors.white12,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              // Header
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 16, 12, 8),
                child: Row(
                  children: [
                    Text(
                      'Notifikasi',
                      style: GoogleFonts.outfit(
                          color: Colors.white,
                          fontWeight: FontWeight.w800,
                          fontSize: 20),
                    ),
                    if (notif.unreadCount > 0) ...[
                      const SizedBox(width: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: const Color(0xFFE63946),
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Text('${notif.unreadCount}',
                            style: GoogleFonts.outfit(
                                color: Colors.white,
                                fontSize: 11,
                                fontWeight: FontWeight.w700)),
                      ),
                    ],
                    const Spacer(),
                    if (notif.notifications.isNotEmpty)
                      TextButton(
                        onPressed: () {
                          notif.markAllRead();
                        },
                        child: Text('Tandai semua',
                            style: GoogleFonts.outfit(
                                color: const Color(0xFFE63946), fontSize: 13)),
                      ),
                  ],
                ),
              ),
              const Divider(color: Colors.white10, height: 1),
              // List
              Expanded(
                child: notif.notifications.isEmpty
                    ? Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            const Icon(Icons.notifications_none_rounded,
                                color: Colors.white12, size: 48),
                            const SizedBox(height: 12),
                            Text('Belum ada notifikasi',
                                style: GoogleFonts.outfit(
                                    color: Colors.white24, fontSize: 14)),
                          ],
                        ),
                      )
                    : ListView.separated(
                        padding: const EdgeInsets.symmetric(vertical: 8),
                        itemCount: notif.notifications.length,
                        separatorBuilder: (_, __) => const Divider(
                            color: Colors.white10, height: 1, indent: 20),
                        itemBuilder: (_, i) {
                          final n = notif.notifications[i];
                          final color = _typeColor(n.type);
                          return Dismissible(
                            key: Key(n.id),
                            direction: DismissDirection.endToStart,
                            background: Container(
                              alignment: Alignment.centerRight,
                              padding: const EdgeInsets.only(right: 20),
                              color: Colors.red.withValues(alpha: 0.2),
                              child: const Icon(Icons.delete_outline,
                                  color: Colors.red),
                            ),
                            onDismissed: (_) => notif.remove(n.id),
                            child: GestureDetector(
                              onTap: () => notif.markRead(n.id),
                              child: Container(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 20, vertical: 14),
                                color: n.isRead
                                    ? Colors.transparent
                                    : const Color(0xFFE63946).withValues(alpha: 0.04),
                                child: Row(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.all(8),
                                      decoration: BoxDecoration(
                                        color: color.withValues(alpha: 0.12),
                                        borderRadius: BorderRadius.circular(10),
                                      ),
                                      child:
                                          Icon(n.icon, color: color, size: 18),
                                    ),
                                    const SizedBox(width: 14),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Row(
                                            children: [
                                              Expanded(
                                                child: Text(n.title,
                                                    style: GoogleFonts.outfit(
                                                        color: Colors.white,
                                                        fontWeight: n.isRead
                                                            ? FontWeight.w500
                                                            : FontWeight.w700,
                                                        fontSize: 13)),
                                              ),
                                              if (!n.isRead)
                                                Container(
                                                    width: 6,
                                                    height: 6,
                                                    decoration:
                                                        const BoxDecoration(
                                                            color: Color(
                                                                0xFFE63946),
                                                            shape: BoxShape
                                                                .circle)),
                                            ],
                                          ),
                                          const SizedBox(height: 3),
                                          Text(n.body,
                                              style: GoogleFonts.outfit(
                                                  color: Colors.white54,
                                                  fontSize: 12)),
                                          const SizedBox(height: 4),
                                          Text(_timeAgo(n.createdAt),
                                              style: GoogleFonts.outfit(
                                                  color: Colors.white24,
                                                  fontSize: 11)),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          );
                        },
                      ),
              ),
            ],
          ),
        );
      },
    );
  }
}

// ─── NOTIFICATION BELL BUTTON ───
class NotificationBell extends StatelessWidget {
  final bool isKasirScreen;
  const NotificationBell({super.key, this.isKasirScreen = false});

  @override
  Widget build(BuildContext context) {
    return Consumer<NotificationProvider>(
      builder: (ctx, notif, _) => GestureDetector(
        onTap: () {
          if (isKasirScreen) {
            Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => const NotificationsScreen()),
            );
          } else {
            showModalBottomSheet(
              context: context,
              isScrollControlled: true,
              backgroundColor: Colors.transparent,
              builder: (_) => const NotificationPanel(),
            );
          }
        },
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            const Icon(Icons.notifications_outlined,
                color: Colors.white, size: 26),
            if (notif.hasUnread)
              Positioned(
                right: -2,
                top: -2,
                child: Container(
                  width: 10,
                  height: 10,
                  decoration: BoxDecoration(
                    color: const Color(0xFFE63946),
                    shape: BoxShape.circle,
                    border:
                        Border.all(color: const Color(0xFF141414), width: 1.5),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
