import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../models/film_model.dart';
import 'customer_payment_screen.dart';

class CustomerFoodSelectionScreen extends StatefulWidget {
  final Film film;
  final dynamic showtime;
  final List<int> selectedSeats;
  final List<String> seatLabels;
  final double totalPrice;

  const CustomerFoodSelectionScreen({
    super.key,
    required this.film,
    required this.showtime,
    required this.selectedSeats,
    required this.seatLabels,
    required this.totalPrice,
  });

  @override
  State<CustomerFoodSelectionScreen> createState() => _CustomerFoodSelectionScreenState();
}

class _CustomerFoodSelectionScreenState extends State<CustomerFoodSelectionScreen> {
  final List<Map<String, dynamic>> _foods = [
    {'id': 1, 'name': 'Popcorn Medium', 'price': 35000, 'image': 'https://i.pravatar.cc/100?img=1'},
    {'id': 2, 'name': 'Popcorn Large', 'price': 45000, 'image': 'https://i.pravatar.cc/100?img=2'},
    {'id': 3, 'name': 'Nachos', 'price': 40000, 'image': 'https://i.pravatar.cc/100?img=3'},
    {'id': 4, 'name': 'French Fries', 'price': 25000, 'image': 'https://i.pravatar.cc/100?img=4'},
    {'id': 5, 'name': 'Chicken Nuggets', 'price': 30000, 'image': 'https://i.pravatar.cc/100?img=5'},
    {'id': 6, 'name': 'Hot Dog', 'price': 25000, 'image': 'https://i.pravatar.cc/100?img=6'},
  ];

  final List<Map<String, dynamic>> _drinks = [
    {'id': 11, 'name': 'Soft Drink M', 'price': 15000, 'image': 'https://i.pravatar.cc/100?img=11'},
    {'id': 12, 'name': 'Soft Drink L', 'price': 20000, 'image': 'https://i.pravatar.cc/100?img=12'},
    {'id': 13, 'name': 'Mineral Water', 'price': 10000, 'image': 'https://i.pravatar.cc/100?img=13'},
    {'id': 14, 'name': 'Ice Tea', 'price': 18000, 'image': 'https://i.pravatar.cc/100?img=14'},
    {'id': 15, 'name': 'Coffee', 'price': 22000, 'image': 'https://i.pravatar.cc/100?img=15'},
    {'id': 16, 'name': 'Milkshake', 'price': 28000, 'image': 'https://i.pravatar.cc/100?img=16'},
  ];

  Map<int, int> _quantities = {};

  double get _foodTotal {
    double total = 0;
    _quantities.forEach((id, qty) {
      final food = [..._foods, ..._drinks].firstWhere(
        (f) => f['id'] == id,
        orElse: () => {'price': 0},
      );
      total += food['price'] * qty;
    });
    return total;
  }

  double get _grandTotal => widget.totalPrice + _foodTotal;

  void _updateQuantity(int id, int delta) {
    setState(() {
      final current = _quantities[id] ?? 0;
      final newQty = current + delta;
      if (newQty > 0) {
        _quantities[id] = newQty;
      } else {
        _quantities.remove(id);
      }
    });
  }

  int _getQuantity(int id) => _quantities[id] ?? 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0A0A0A),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0A0A0A),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          'Tambah Makanan',
          style: GoogleFonts.outfit(
            color: Colors.white,
            fontWeight: FontWeight.w700,
          ),
        ),
        centerTitle: true,
      ),
      body: Column(
        children: [
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Makanan',
                    style: GoogleFonts.outfit(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 16),
                  GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 3,
                      crossAxisSpacing: 12,
                      mainAxisSpacing: 12,
                      childAspectRatio: 0.7,
                    ),
                    itemCount: _foods.length,
                    itemBuilder: (context, index) {
                      final food = _foods[index];
                      return _buildFoodItem(food);
                    },
                  ),
                  const SizedBox(height: 24),
                  Text(
                    'Minuman',
                    style: GoogleFonts.outfit(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 16),
                  GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 3,
                      crossAxisSpacing: 12,
                      mainAxisSpacing: 12,
                      childAspectRatio: 0.7,
                    ),
                    itemCount: _drinks.length,
                    itemBuilder: (context, index) {
                      final drink = _drinks[index];
                      return _buildFoodItem(drink);
                    },
                  ),
                ],
              ),
            ),
          ),
          Container(
            padding: const EdgeInsets.all(20),
            decoration: const BoxDecoration(
              color: Color(0xFF141414),
              border: Border(top: BorderSide(color: Color(0xFF2A2A2A))),
            ),
            child: SafeArea(
              top: false,
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Tiket + Makanan',
                            style: GoogleFonts.outfit(
                              color: Colors.white54,
                              fontSize: 12,
                            ),
                          ),
                          Text(
                            'Rp ${_grandTotal.toStringAsFixed(0).replaceAllMapped(RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]}.')}',
                            style: GoogleFonts.outfit(
                              color: Colors.white,
                              fontSize: 18,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ],
                      ),
                      if (_quantities.isNotEmpty)
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                          decoration: BoxDecoration(
                            color: const Color(0xFFE63946).withValues(alpha: 0.2),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Text(
                            '${_quantities.values.fold(0, (a, b) => a + b)} item',
                            style: GoogleFonts.outfit(
                              color: const Color(0xFFE63946),
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => CustomerPaymentScreen(
                              film: widget.film,
                              showtime: widget.showtime,
                              selectedSeats: widget.selectedSeats,
                              seatLabels: widget.seatLabels,
                              ticketPrice: widget.totalPrice,
                              foodPrice: _foodTotal,
                              foods: _quantities,
                              allFoods: [..._foods, ..._drinks],
                            ),
                          ),
                        );
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFFE63946),
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(30),
                        ),
                        elevation: 0,
                      ),
                      child: Text(
                        'Lanjut ke Pembayaran',
                        style: GoogleFonts.outfit(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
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

  Widget _buildFoodItem(Map<String, dynamic> item) {
    final id = item['id'] as int;
    final qty = _getQuantity(id);
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFF1C1C1C),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: qty > 0 ? const Color(0xFFE63946) : Colors.transparent,
          width: 2,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Expanded(
            flex: 3,
            child: Container(
              width: double.infinity,
              decoration: BoxDecoration(
                borderRadius: const BorderRadius.vertical(top: Radius.circular(10)),
                image: DecorationImage(
                  image: NetworkImage(item['image']),
                  fit: BoxFit.cover,
                ),
              ),
            ),
          ),
          Expanded(
            flex: 2,
            child: Padding(
              padding: const EdgeInsets.all(8),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    item['name'],
                    style: GoogleFonts.outfit(
                      color: Colors.white,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                    ),
                    textAlign: TextAlign.center,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Rp ${item['price']}',
                    style: GoogleFonts.outfit(
                      color: const Color(0xFFE63946),
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 4),
                  if (qty > 0)
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        GestureDetector(
                          onTap: () => _updateQuantity(id, -1),
                          child: Container(
                            padding: const EdgeInsets.all(4),
                            decoration: BoxDecoration(
                              color: const Color(0xFFE63946),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: const Icon(Icons.remove, size: 14, color: Colors.white),
                          ),
                        ),
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 8),
                          child: Text(
                            '$qty',
                            style: GoogleFonts.outfit(
                              color: Colors.white,
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                        GestureDetector(
                          onTap: () => _updateQuantity(id, 1),
                          child: Container(
                            padding: const EdgeInsets.all(4),
                            decoration: BoxDecoration(
                              color: const Color(0xFFE63946),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: const Icon(Icons.add, size: 14, color: Colors.white),
                          ),
                        ),
                      ],
                    )
                  else
                    GestureDetector(
                      onTap: () => _updateQuantity(id, 1),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                        decoration: BoxDecoration(
                          color: const Color(0xFF2A2A2A),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text(
                          'Tambah',
                          style: GoogleFonts.outfit(
                            color: Colors.white,
                            fontSize: 10,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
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
}
