import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../models/showtime_model.dart';
import '../../models/seat_model.dart';
import '../../services/api_service.dart';
import '../main/main_screen.dart';

class OrderConfirmationScreen extends StatefulWidget {
  final Showtime showtime;
  final List<Seat> selectedSeats;

  const OrderConfirmationScreen(
      {super.key, required this.showtime, required this.selectedSeats});

  @override
  State<OrderConfirmationScreen> createState() =>
      _OrderConfirmationScreenState();
}

class _OrderConfirmationScreenState extends State<OrderConfirmationScreen> {
  final ApiService _apiService = ApiService();
  bool _isLoadingFoods = true;
  bool _isProcessing = false;
  final _customerNameController = TextEditingController();
  String _paymentMethod = 'cash';

  List<dynamic> _foods = [];
  final Map<int, int> _foodQuantities = {};
  String _searchQuery = '';
  String _selectedCategory = 'All Items';

  final List<String> _categories = [
    'All Items',
    'Snacks',
    'Popcorn',
    'Beverages',
    'Combo Deals'
  ];

  @override
  void initState() {
    super.initState();
    _loadFoods();
  }

  Future<void> _loadFoods() async {
    try {
      final response = await _apiService.dio.get('/foods?is_active=true');
      setState(() {
        _foods = response.data['data'];
        _isLoadingFoods = false;
      });
    } catch (e) {
      if (mounted) {
        setState(() => _isLoadingFoods = false);
        ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Failed to load foods')));
      }
    }
  }

  double get _ticketTotal =>
      widget.selectedSeats.length * widget.showtime.price;

  int get _totalFoodItems {
    return _foodQuantities.values.fold(0, (sum, qty) => sum + qty);
  }

  double get _foodTotal {
    double total = 0;
    _foodQuantities.forEach((foodId, qty) {
      final food = _foods.firstWhere((f) => f['id'] == foodId,
          orElse: () => {'price': 0});
      total += (double.tryParse(food['price'].toString()) ?? 0) * qty;
    });
    return total;
  }

  double get _grandTotal => _ticketTotal + _foodTotal;

  Future<void> _createOrder() async {
    setState(() => _isProcessing = true);
    Navigator.pop(context); // Close the bottom sheet

    try {
      final orderData = {
        'showtime_id': widget.showtime.id,
        'seat_ids': widget.selectedSeats.map((s) => s.id).toList(),
        'foods': _foodQuantities.entries
            .where((e) => e.value > 0)
            .map((e) => {'food_id': e.key, 'quantity': e.value})
            .toList(),
        'customer_name': _customerNameController.text,
        'payment_method': _paymentMethod,
      };

      await _apiService.dio.post('/orders', data: orderData);

      if (mounted) {
        showDialog(
          context: context,
          barrierDismissible: false,
          builder: (ctx) => AlertDialog(
            backgroundColor: Colors.white,
            shape:
                RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Column(
              children: [
                const Icon(Icons.check_circle, color: Colors.green, size: 60),
                const SizedBox(height: 16),
                Text('Order Success!',
                    style: GoogleFonts.inter(
                        fontWeight: FontWeight.bold, color: Colors.black87)),
              ],
            ),
            content: Text(
              'Your tickets and concessions have been booked.',
              textAlign: TextAlign.center,
              style: GoogleFonts.inter(color: Colors.black54),
            ),
            actionsAlignment: MainAxisAlignment.center,
            actions: [
              ElevatedButton(
                onPressed: () {
                  Navigator.of(ctx).pushAndRemoveUntil(
                    MaterialPageRoute(builder: (_) => const MainScreen()),
                    (route) => false,
                  );
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFE63946),
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(30)),
                  padding:
                      const EdgeInsets.symmetric(horizontal: 32, vertical: 12),
                ),
                child: Text('Done',
                    style: GoogleFonts.inter(fontWeight: FontWeight.bold)),
              ),
            ],
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Failed to create order')));
      }
    } finally {
      if (mounted) setState(() => _isProcessing = false);
    }
  }

  void _showCheckoutBottomSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) {
        return StatefulBuilder(
            builder: (BuildContext context, StateSetter setModalState) {
          return Container(
            padding: EdgeInsets.only(
              left: 20,
              right: 20,
              top: 24,
              bottom: MediaQuery.of(context).viewInsets.bottom + 24,
            ),
            decoration: const BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  'Order Summary',
                  style: GoogleFonts.inter(
                      fontSize: 20,
                      fontWeight: FontWeight.w800,
                      color: Colors.black87),
                ),
                const SizedBox(height: 16),

                // Breakdown
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('${widget.selectedSeats.length} Tickets',
                        style: GoogleFonts.inter(
                            fontSize: 14, color: Colors.black54)),
                    Text('Rp ${_formatPrice(_ticketTotal)}',
                        style: GoogleFonts.inter(
                            fontSize: 14,
                            fontWeight: FontWeight.w600,
                            color: Colors.black87)),
                  ],
                ),
                if (_foodTotal > 0) ...[
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('Concessions ($_totalFoodItems items)',
                          style: GoogleFonts.inter(
                              fontSize: 14, color: Colors.black54)),
                      Text('Rp ${_formatPrice(_foodTotal)}',
                          style: GoogleFonts.inter(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: Colors.black87)),
                    ],
                  ),
                ],
                const Divider(height: 32),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Grand Total',
                        style: GoogleFonts.inter(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: Colors.black87)),
                    Text('Rp ${_formatPrice(_grandTotal)}',
                        style: GoogleFonts.inter(
                            fontSize: 20,
                            fontWeight: FontWeight.w900,
                            color: const Color(0xFFE63946))),
                  ],
                ),

                const SizedBox(height: 24),

                // Form Fields
                TextField(
                  controller: _customerNameController,
                  style: GoogleFonts.inter(color: Colors.black87),
                  decoration: InputDecoration(
                    labelText: 'Customer Name (Optional)',
                    labelStyle: GoogleFonts.inter(color: Colors.black54),
                    border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12)),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide:
                          const BorderSide(color: Color(0xFFE63946), width: 2),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                DropdownButtonFormField<String>(
                  initialValue: _paymentMethod,
                  dropdownColor: Colors.white,
                  style: GoogleFonts.inter(color: Colors.black87),
                  decoration: InputDecoration(
                    labelText: 'Payment Method',
                    labelStyle: GoogleFonts.inter(color: Colors.black54),
                    border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12)),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide:
                          const BorderSide(color: Color(0xFFE63946), width: 2),
                    ),
                  ),
                  items: [
                    DropdownMenuItem(
                        value: 'cash',
                        child: Text('Cash',
                            style: GoogleFonts.inter(color: Colors.black87))),
                    DropdownMenuItem(
                        value: 'qris',
                        child: Text('QRIS',
                            style: GoogleFonts.inter(color: Colors.black87))),
                    DropdownMenuItem(
                        value: 'ewallet',
                        child: Text('E-Wallet',
                            style: GoogleFonts.inter(color: Colors.black87))),
                    DropdownMenuItem(
                        value: 'bank_transfer',
                        child: Text('Bank Transfer',
                            style: GoogleFonts.inter(color: Colors.black87))),
                  ],
                  onChanged: (v) => setModalState(() => _paymentMethod = v!),
                ),

                const SizedBox(height: 32),
                ElevatedButton(
                  onPressed: _createOrder,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFFE63946),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 18),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(30)),
                    elevation: 0,
                  ),
                  child: Text('Place Order',
                      style: GoogleFonts.inter(
                          fontSize: 16, fontWeight: FontWeight.w700)),
                ),
              ],
            ),
          );
        });
      },
    );
  }

  String _formatPrice(double price) {
    if (price == 0) return '0';
    String p = price.toStringAsFixed(0);
    final reg = RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))');
    return p.replaceAllMapped(reg, (Match match) => '${match[1]}.');
  }

  @override
  Widget build(BuildContext context) {
    // Light Theme background
    final filteredFoods = _foods.where((f) {
      final nameMatches = f['name']
          .toString()
          .toLowerCase()
          .contains(_searchQuery.toLowerCase());
      // For now, no strict category filtering exists in backend, simulate it if needed
      // but let's just use Name for now since all foods are mixed.
      return nameMatches;
    }).toList();

    return Scaffold(
      backgroundColor: const Color(0xFFF9F9FB), // Off-white
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        centerTitle: true,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.black87),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          'Concessions Menu',
          style: GoogleFonts.inter(
            color: Colors.black87,
            fontWeight: FontWeight.w800,
            fontSize: 18,
          ),
        ),
      ),
      bottomNavigationBar: _buildStickyBottomBar(),
      body: _isProcessing
          ? const Center(
              child: CircularProgressIndicator(color: Color(0xFFE63946)))
          : Column(
              children: [
                Container(
                  color: Colors.white,
                  padding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  child: Column(
                    children: [
                      // Search Bar
                      TextField(
                        onChanged: (val) => setState(() => _searchQuery = val),
                        style: GoogleFonts.inter(color: Colors.black87),
                        decoration: InputDecoration(
                          hintText: 'Search foods or drinks...',
                          hintStyle: GoogleFonts.inter(color: Colors.grey[400]),
                          prefixIcon:
                              const Icon(Icons.search, color: Colors.grey),
                          filled: true,
                          fillColor: Colors.grey[100],
                          contentPadding:
                              const EdgeInsets.symmetric(vertical: 0),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(30),
                            borderSide: BorderSide.none,
                          ),
                        ),
                      ),
                      const SizedBox(height: 16),
                      // Scrollable categories (Mock)
                      SizedBox(
                        height: 38,
                        child: ListView.builder(
                          scrollDirection: Axis.horizontal,
                          itemCount: _categories.length,
                          itemBuilder: (context, index) {
                            final cat = _categories[index];
                            final isSelected = cat == _selectedCategory;
                            return GestureDetector(
                              onTap: () =>
                                  setState(() => _selectedCategory = cat),
                              child: AnimatedContainer(
                                duration: const Duration(milliseconds: 200),
                                margin: const EdgeInsets.only(right: 8),
                                padding:
                                    const EdgeInsets.symmetric(horizontal: 20),
                                decoration: BoxDecoration(
                                  color: isSelected
                                      ? const Color(0xFFE63946)
                                      : Colors.transparent,
                                  borderRadius: BorderRadius.circular(20),
                                  border: Border.all(
                                    color: isSelected
                                        ? const Color(0xFFE63946)
                                        : Colors.grey[300]!,
                                  ),
                                ),
                                alignment: Alignment.center,
                                child: Text(
                                  cat,
                                  style: GoogleFonts.inter(
                                    color: isSelected
                                        ? Colors.white
                                        : Colors.grey[700],
                                    fontWeight: isSelected
                                        ? FontWeight.w600
                                        : FontWeight.w500,
                                    fontSize: 13,
                                  ),
                                ),
                              ),
                            );
                          },
                        ),
                      ),
                      const SizedBox(height: 8),
                    ],
                  ),
                ),
                Expanded(
                  child: _isLoadingFoods
                      ? const Center(
                          child: CircularProgressIndicator(
                              color: Color(0xFFE63946)))
                      : filteredFoods.isEmpty
                          ? Center(
                              child: Text('Kosong',
                                  style: GoogleFonts.inter(color: Colors.grey)))
                          : GridView.builder(
                              padding: const EdgeInsets.all(16),
                              gridDelegate:
                                  const SliverGridDelegateWithFixedCrossAxisCount(
                                crossAxisCount: 2,
                                childAspectRatio: 0.75,
                                crossAxisSpacing: 16,
                                mainAxisSpacing: 16,
                              ),
                              itemCount: filteredFoods.length,
                              itemBuilder: (context, index) {
                                final food = filteredFoods[index];
                                final int foodId = food['id'];
                                final double price =
                                    double.tryParse(food['price'].toString()) ??
                                        0;
                                final int qty = _foodQuantities[foodId] ?? 0;

                                return _buildFoodCard(food, price, qty, foodId);
                              },
                            ),
                ),
              ],
            ),
    );
  }

  Widget _buildFoodCard(
      Map<String, dynamic> food, double price, int qty, int foodId) {
    bool hasQty = qty > 0;
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.03),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
        border: hasQty
            ? Border.all(color: const Color(0xFFE63946), width: 1.5)
            : null,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Image top half
          Expanded(
            flex: 5,
            child: ClipRRect(
              borderRadius:
                  const BorderRadius.vertical(top: Radius.circular(16)),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  food['image_url'] != null && food['image_url'].isNotEmpty
                      ? Image.network(
                          food['image_url'],
                          fit: BoxFit.cover,
                          errorBuilder: (_, __, ___) => _buildPlaceholder(),
                        )
                      : _buildPlaceholder(),
                  if (hasQty)
                    Container(
                      color: const Color(0xFFE63946).withValues(alpha: 0.05),
                    ),
                ],
              ),
            ),
          ),
          // Info bottom half
          Expanded(
            flex: 4,
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    food['name'],
                    style: GoogleFonts.inter(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: Colors.black87,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  Text(
                    'Rp ${_formatPrice(price)}',
                    style: GoogleFonts.inter(
                      fontSize: 13,
                      fontWeight: FontWeight.w800,
                      color: const Color(0xFFE63946),
                    ),
                  ),

                  // Quantity Selector Pill
                  Container(
                    margin: const EdgeInsets.only(top: 6),
                    height: 32,
                    decoration: BoxDecoration(
                      color:
                          hasQty ? const Color(0xFFE63946) : Colors.grey[100],
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        IconButton(
                          padding: EdgeInsets.zero,
                          iconSize: 16,
                          color: hasQty ? Colors.white : Colors.grey[600],
                          icon: const Icon(Icons.remove),
                          onPressed: qty > 0
                              ? () => setState(
                                  () => _foodQuantities[foodId] = qty - 1)
                              : null,
                        ),
                        Text(
                          hasQty ? '$qty' : 'Add',
                          style: GoogleFonts.inter(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: hasQty ? Colors.white : Colors.black87,
                          ),
                        ),
                        IconButton(
                          padding: EdgeInsets.zero,
                          iconSize: 16,
                          color: hasQty ? Colors.white : Colors.black87,
                          icon: const Icon(Icons.add),
                          onPressed: () =>
                              setState(() => _foodQuantities[foodId] = qty + 1),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPlaceholder() {
    return Container(
      color: Colors.grey[200],
      child: const Icon(Icons.fastfood, color: Colors.grey, size: 40),
    );
  }

  Widget _buildStickyBottomBar() {
    return Container(
      padding: const EdgeInsets.fromLTRB(20, 16, 20, 28),
      decoration: BoxDecoration(
        color: const Color(0xFFE63946),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFFE63946).withValues(alpha: 0.3),
            blurRadius: 16,
            offset: const Offset(0, -4),
          ),
        ],
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          // Left side: icon and total
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.2),
                  shape: BoxShape.circle,
                ),
                child: const Icon(Icons.shopping_bag_outlined,
                    color: Colors.white, size: 20),
              ),
              const SizedBox(width: 12),
              Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '$_totalFoodItems items + ${widget.selectedSeats.length} tkts',
                    style: GoogleFonts.inter(fontSize: 12, color: Colors.white),
                  ),
                  Text(
                    'Rp ${_formatPrice(_grandTotal)}',
                    style: GoogleFonts.inter(
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                      color: Colors.white,
                    ),
                  ),
                ],
              ),
            ],
          ),

          // Right side: Checkout button
          ElevatedButton(
            onPressed: _showCheckoutBottomSheet,
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.white,
              foregroundColor: const Color(0xFFE63946),
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(30),
              ),
              elevation: 0,
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'Checkout Foods',
                  style: GoogleFonts.inter(
                    fontSize: 13,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(width: 6),
                const Icon(Icons.arrow_forward_rounded, size: 16),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
