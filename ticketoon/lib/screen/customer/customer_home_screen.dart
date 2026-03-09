import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../services/api_service.dart';
import '../../models/film_model.dart';
import '../../providers/auth_provider.dart';
import '../widgets/film_card.dart';
import 'customer_film_detail_screen.dart';
import '../main/main_screen.dart';

class CustomerHomeScreen extends StatefulWidget {
  const CustomerHomeScreen({super.key});

  @override
  State<CustomerHomeScreen> createState() => _CustomerHomeScreenState();
}

class _CustomerHomeScreenState extends State<CustomerHomeScreen>
    with SingleTickerProviderStateMixin {
  final ApiService _apiService = ApiService();
  List<Film> _films = [];
  bool _isLoading = true;
  late TabController _tabController;

  final List<String> _tabs = ['Sedang Tayang', 'Akan Datang', '3D'];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: _tabs.length, vsync: this);
    _loadFilms();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadFilms() async {
    try {
      final response = await _apiService.dio.get('/films?is_active=true');
      final List data = response.data['data'];
      setState(() {
        _films = data.map((json) => Film.fromJson(json)).toList();
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Gagal memuat film')));
      }
    }
  }

  List<Film> _getFilmsForTab(int index) {
    switch (index) {
      case 0:
        return _films;
      case 1:
        return _films
            .where((f) => f.rating == 'SU' || f.rating == '13+')
            .toList();
      case 2:
        return _films.where((f) => f.duration > 100).toList();
      default:
        return _films;
    }
  }

  void _navigateToDetail(Film film) {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => CustomerFilmDetailScreen(film: film)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final userName = auth.user?.name.split(' ').first ?? 'Pelanggan';

    return Container(
      color: const Color(0xFF141414),
      child: SafeArea(
        child: Column(
          children: [
            _buildHeader(userName),
            _buildCustomTabBar(),
            Expanded(
              child: _isLoading
                  ? const Center(
                      child:
                          CircularProgressIndicator(color: Color(0xFFE63946)))
                  : RefreshIndicator(
                      onRefresh: _loadFilms,
                      color: const Color(0xFFE63946),
                      backgroundColor: const Color(0xFF1C1C1C),
                      child: TabBarView(
                        controller: _tabController,
                        children: List.generate(
                          _tabs.length,
                          (index) => _buildFilmList(index),
                        ),
                      ),
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildHeader(String userName) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Hai, $userName',
                style: GoogleFonts.outfit(
                  color: Colors.white,
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                'Mau nonton apa',
                style: GoogleFonts.outfit(
                  color: Colors.white54,
                  fontSize: 13,
                  fontWeight: FontWeight.w400,
                ),
              ),
            ],
          ),
          Row(
            children: [
              Container(
                width: 36,
                height: 36,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  image: const DecorationImage(
                    image: NetworkImage('https://i.pravatar.cc/100?img=33'),
                    fit: BoxFit.cover,
                  ),
                  border: Border.all(color: Colors.white24, width: 1),
                ),
              ),
            ],
          )
        ],
      ),
    );
  }

  Widget _buildCustomTabBar() {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: TabBar(
        controller: _tabController,
        isScrollable: true,
        dividerColor: Colors.transparent,
        indicator: BoxDecoration(
          color: const Color(0xFFE63946),
          borderRadius: BorderRadius.circular(24),
        ),
        labelColor: Colors.white,
        unselectedLabelColor: Colors.white54,
        labelStyle:
            GoogleFonts.outfit(fontWeight: FontWeight.w600, fontSize: 13),
        unselectedLabelStyle:
            GoogleFonts.outfit(fontWeight: FontWeight.w500, fontSize: 13),
        indicatorSize: TabBarIndicatorSize.tab,
        tabAlignment: TabAlignment.center,
        padding: const EdgeInsets.symmetric(horizontal: 16),
        tabs: _tabs
            .map((tab) => Tab(
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: Text(tab),
                  ),
                ))
            .toList(),
      ),
    );
  }

  Widget _buildFilmList(int tabIndex) {
    final films = _getFilmsForTab(tabIndex);

    if (films.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.movie_creation_outlined,
                size: 72, color: Colors.white12),
            const SizedBox(height: 16),
            Text(
              'Tidak ada film tersedia',
              style: GoogleFonts.outfit(
                  color: Colors.white38,
                  fontSize: 16,
                  fontWeight: FontWeight.w600),
            ),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
      itemCount: films.length,
      itemBuilder: (context, index) {
        final film = films[index];
        return FilmCard(
          film: film,
          onTap: () => _navigateToDetail(film),
        );
      },
    );
  }
}
