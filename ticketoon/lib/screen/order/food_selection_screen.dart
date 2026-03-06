import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../services/api_service.dart';

class FoodSelectionScreen extends StatefulWidget {
  final bool isStandalone;
  final Function(List<Map<String, dynamic>>)? onFoodsSelected;

  const FoodSelectionScreen({
    super.key,
    this.isStandalone = false,
    this.onFoodsSelected,
  });

  @override
  State<FoodSelectionScreen> createState() => _FoodSelectionScreenState();
}

class _FoodSelectionScreenState extends State<FoodSelectionScreen>
    with TickerProviderStateMixin {
  final ApiService _api = ApiService();
  List<dynamic> _foods = [];
  bool _isLoading = true;
  String? _error;
  final Map<int, int> _cart = {}; // food id -> quantity
  late TabController _tabController;
  final List<String> _categories = ['All', 'Food', 'Drink', 'Combo'];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: _categories.length, vsync: this);
    _loadFoods();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadFoods() async {
    try {
      final res = await _api.dio.get('/foods');
      setState(() {
        _foods = res.data['data'] ?? [];
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _error = 'Failed to load menu. Please try again.';
        _isLoading = false;
      });
    }
  }

  List<dynamic> _getFiltered(int tabIndex) {
    if (tabIndex == 0) return _foods;
    final cat = _categories[tabIndex].toLowerCase();
    return _foods
        .where((f) => (f['category'] ?? '').toString().toLowerCase() == cat)
        .toList();
  }

  int get _totalItems => _cart.values.fold(0, (a, b) => a + b);
  int get _totalPrice {
    int total = 0;
    _cart.forEach((id, qty) {
      final food = _foods.firstWhere((f) => f['id'] == id, orElse: () => null);
      if (food != null) total += ((food['price'] ?? 0) * qty) as int;
    });
    return total;
  }

  void _addToCart(dynamic food) {
    setState(() {
      final id = food['id'] as int;
      _cart[id] = (_cart[id] ?? 0) + 1;
    });
  }

  void _removeFromCart(dynamic food) {
    setState(() {
      final id = food['id'] as int;
      if ((_cart[id] ?? 0) > 0) _cart[id] = _cart[id]! - 1;
      if (_cart[id] == 0) _cart.remove(id);
    });
  }

  String _formatPrice(dynamic price) {
    final n = (price ?? 0) as num;
    return 'Rp ${n.toStringAsFixed(0).replaceAllMapped(RegExp(r'(\d)(?=(\d{3})+(?!\d))'), (m) => '${m[1]}.')}';
  }

  String _categoryEmoji(String? cat) {
    switch ((cat ?? '').toLowerCase()) {
      case 'drink':
        return '🥤';
      case 'combo':
        return '🎁';
      default:
        return '🍔';
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF141414),
      body: SafeArea(
        child: Column(
          children: [
            _buildHeader(),
            _buildTabs(),
            Expanded(child: _buildBody()),
            if (_totalItems > 0) _buildCartBar(),
          ],
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 24, 20, 8),
      child: Row(
        children: [
          Text(
            'Concessions',
            style: GoogleFonts.outfit(
              color: Colors.white,
              fontSize: 26,
              fontWeight: FontWeight.w800,
              letterSpacing: -0.5,
            ),
          ),
          const SizedBox(width: 8),
          Text('🍿', style: const TextStyle(fontSize: 24)),
          const Spacer(),
          if (_totalItems > 0)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: const Color(0xFFE63946).withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(20),
                border:
                    Border.all(color: const Color(0xFFE63946).withValues(alpha: 0.4)),
              ),
              child: Row(
                children: [
                  const Icon(Icons.shopping_cart_outlined,
                      color: Color(0xFFE63946), size: 16),
                  const SizedBox(width: 4),
                  Text(
                    '$_totalItems',
                    style: GoogleFonts.outfit(
                        color: const Color(0xFFE63946),
                        fontWeight: FontWeight.w700,
                        fontSize: 14),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildTabs() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
      decoration: BoxDecoration(
        color: const Color(0xFF1E1E1E),
        borderRadius: BorderRadius.circular(12),
      ),
      child: TabBar(
        controller: _tabController,
        indicator: BoxDecoration(
          color: const Color(0xFFE63946),
          borderRadius: BorderRadius.circular(10),
        ),
        indicatorSize: TabBarIndicatorSize.tab,
        indicatorPadding: const EdgeInsets.all(4),
        labelColor: Colors.white,
        unselectedLabelColor: Colors.white54,
        labelStyle:
            GoogleFonts.outfit(fontWeight: FontWeight.w700, fontSize: 13),
        unselectedLabelStyle:
            GoogleFonts.outfit(fontWeight: FontWeight.w500, fontSize: 13),
        dividerColor: Colors.transparent,
        onTap: (_) => setState(() {}),
        tabs: _categories.map((c) => Tab(text: c)).toList(),
      ),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const Center(
          child: CircularProgressIndicator(color: Color(0xFFE63946)));
    }
    if (_error != null) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.wifi_off_rounded, color: Colors.white30, size: 48),
            const SizedBox(height: 16),
            Text(_error!,
                style: const TextStyle(color: Colors.white54, fontSize: 14)),
            const SizedBox(height: 16),
            TextButton(
              onPressed: () {
                setState(() {
                  _isLoading = true;
                  _error = null;
                });
                _loadFoods();
              },
              child: const Text('Retry',
                  style: TextStyle(color: Color(0xFFE63946))),
            ),
          ],
        ),
      );
    }

    final filtered = _getFiltered(_tabController.index);
    if (filtered.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text('🍽️', style: const TextStyle(fontSize: 48)),
            const SizedBox(height: 12),
            Text('No items in this category',
                style: GoogleFonts.outfit(color: Colors.white38, fontSize: 15)),
          ],
        ),
      );
    }

    return GridView.builder(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        childAspectRatio: 0.75,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
      ),
      itemCount: filtered.length,
      itemBuilder: (ctx, i) => _buildFoodCard(filtered[i]),
    );
  }

  Widget _buildFoodCard(dynamic food) {
    final id = food['id'] as int;
    final qty = _cart[id] ?? 0;
    final hasImage =
        food['image_url'] != null && (food['image_url'] as String).isNotEmpty;

    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFF1E1E1E),
        borderRadius: BorderRadius.circular(16),
        border: qty > 0
            ? Border.all(color: const Color(0xFFE63946), width: 1.5)
            : Border.all(color: Colors.white.withValues(alpha: 0.06)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Image / Placeholder
          Expanded(
            child: ClipRRect(
              borderRadius:
                  const BorderRadius.vertical(top: Radius.circular(16)),
              child: hasImage
                  ? Image.network(
                      food['image_url'],
                      width: double.infinity,
                      fit: BoxFit.cover,
                      errorBuilder: (_, __, ___) => _placeholder(food),
                    )
                  : _placeholder(food),
            ),
          ),
          // Info
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 10, 12, 4),
            child: Text(
              food['name'] ?? '',
              style: GoogleFonts.outfit(
                  color: Colors.white,
                  fontWeight: FontWeight.w700,
                  fontSize: 13),
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    _formatPrice(food['price']),
                    style: GoogleFonts.outfit(
                        color: const Color(0xFFE63946),
                        fontWeight: FontWeight.w700,
                        fontSize: 12),
                  ),
                ),
                // Quantity control
                if (qty == 0)
                  GestureDetector(
                    onTap: () => _addToCart(food),
                    child: Container(
                      padding: const EdgeInsets.all(4),
                      decoration: BoxDecoration(
                        color: const Color(0xFFE63946),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child:
                          const Icon(Icons.add, color: Colors.white, size: 16),
                    ),
                  )
                else
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      GestureDetector(
                        onTap: () => _removeFromCart(food),
                        child: Container(
                          padding: const EdgeInsets.all(4),
                          decoration: BoxDecoration(
                            color: Colors.white12,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: const Icon(Icons.remove,
                              color: Colors.white, size: 14),
                        ),
                      ),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 6),
                        child: Text('$qty',
                            style: GoogleFonts.outfit(
                                color: Colors.white,
                                fontWeight: FontWeight.w800,
                                fontSize: 14)),
                      ),
                      GestureDetector(
                        onTap: () => _addToCart(food),
                        child: Container(
                          padding: const EdgeInsets.all(4),
                          decoration: BoxDecoration(
                            color: const Color(0xFFE63946),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: const Icon(Icons.add,
                              color: Colors.white, size: 14),
                        ),
                      ),
                    ],
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _placeholder(dynamic food) {
    return Container(
      color: const Color(0xFF2A2A2A),
      child: Center(
        child: Text(
          _categoryEmoji(food['category']),
          style: const TextStyle(fontSize: 40),
        ),
      ),
    );
  }

  Widget _buildCartBar() {
    return Container(
      margin: const EdgeInsets.fromLTRB(16, 0, 16, 12),
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFFE63946), Color(0xFFc1121f)],
        ),
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFFE63946).withValues(alpha: 0.4),
            blurRadius: 12,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            decoration: BoxDecoration(
              color: Colors.white.withValues(alpha: 0.2),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Text(
              '$_totalItems',
              style: GoogleFonts.outfit(
                  color: Colors.white,
                  fontWeight: FontWeight.w800,
                  fontSize: 14),
            ),
          ),
          const SizedBox(width: 12),
          Text(
            'View Cart',
            style: GoogleFonts.outfit(
                color: Colors.white, fontWeight: FontWeight.w700, fontSize: 16),
          ),
          const Spacer(),
          Text(
            _formatPrice(_totalPrice),
            style: GoogleFonts.outfit(
                color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15),
          ),
          const SizedBox(width: 8),
          const Icon(Icons.arrow_forward_ios_rounded,
              color: Colors.white, size: 16),
        ],
      ),
    );
  }
}
