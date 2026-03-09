import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../models/film_model.dart';
import '../../services/api_service.dart';
import '../../providers/auth_provider.dart';
import 'customer_order_confirmation_screen.dart';

class CustomerPaymentScreen extends StatefulWidget {
  final Film film;
  final dynamic showtime;
  final List<int> selectedSeats;
  final List<String> seatLabels;
  final double ticketPrice;
  final double foodPrice;
  final Map<int, int> foods;
  final List<Map<String, dynamic>> allFoods;

  const CustomerPaymentScreen({
    super.key,
    required this.film,
    required this.showtime,
    required this.selectedSeats,
    required this.seatLabels,
    required this.ticketPrice,
    required this.foodPrice,
    required this.foods,
    required this.allFoods,
  });

  @override
  State<CustomerPaymentScreen> createState() => _CustomerPaymentScreenState();
}

class _CustomerPaymentScreenState extends State<CustomerPaymentScreen> {
  final ApiService _apiService = ApiService();
  List<dynamic> _paymentMethods = [];
  bool _isLoadingMethods = true;
  int _selectedMethodIndex = -1;
  bool _isProcessing = false;

  double get _grandTotal => widget.ticketPrice + widget.foodPrice;

  @override
  void initState() {
    super.initState();
    _loadPaymentMethods();
  }

  Future<void> _loadPaymentMethods() async {
    try {
      final response = await _apiService.getSettings();
      setState(() {
        _paymentMethods = response.data['data']?['payment_methods'] ?? [
          {'id': 1, 'name': 'Bank Transfer', 'image': 'https://i.pravatar.cc/100?img=20'},
          {'id': 2, 'name': 'E-Wallet', 'image': 'https://i.pravatar.cc/100?img=21'},
          {'id': 3, 'name': 'Qris', 'image': 'https://i.pravatar.cc/100?img=22'},
        ];
        _isLoadingMethods = false;
      });
    } catch (e) {
      setState(() {
        _paymentMethods = [
          {'id': 1, 'name': 'Bank Transfer', 'image': 'https://i.pravatar.cc/100?img=20'},
          {'id': 2, 'name': 'E-Wallet', 'image': 'https://i.pravatar.cc/100?img=21'},
          {'id': 3, 'name': 'Qris', 'image': 'https://i.pravatar.cc/100?img=22'},
        ];
        _isLoadingMethods = false;
      });
    }
  }

  Future<void> _createOrder() async {
    if (_selectedMethodIndex < 0) return;
    
    setState(() => _isProcessing = true);
    
    try {
      final auth = context.read<AuthProvider>();
      final response = await _apiService.dio.post('/orders', data: {
        'film_id': widget.film.id,
        'showtime_id': widget.showtime['id'],
        'seats': widget.seatLabels,
        'foods': widget.foods.map((k, v) => MapEntry(k.toString(), v)),
        'payment_method': _paymentMethods[_selectedMethodIndex]['name'],
        'total_amount': _grandTotal,
      });
      
      if (!mounted) return;
      
      final orderData = response.data['data'];
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(
          builder: (_) => CustomerOrderConfirmationScreen(
            film: widget.film,
            showtime: widget.showtime,
            seatLabels: widget.seatLabels,
            ticketPrice: widget.ticketPrice,
            foodPrice: widget.foodPrice,
            allFoods: widget.allFoods,
            foods: widget.foods,
            orderId: orderData['id'] ?? DateTime.now().millisecondsSinceEpoch,
            paymentMethod: _paymentMethods[_selectedMethodIndex]['name'],
          ),
        ),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Gagal membuat pesanan: $e')),
      );
    } finally {
      if (mounted) setState(() => _isProcessing = false);
    }
  }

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
          'Pembayaran',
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
                    'Ringkasan Pesanan',
                    style: GoogleFonts.outfit(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: const Color(0xFF1C1C1C),
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Column(
                      children: [
                        _buildSummaryRow('Film', widget.film.title),
                        _buildSummaryRow('Jam Tayang', widget.showtime['time'] ?? ''),
                        _buildSummaryRow('Kursi', widget.seatLabels.join(', ')),
                        const Divider(color: Color(0xFF2A2A2A), height: 24),
                        _buildSummaryRow('Tiket (${widget.seatLabels.length}x)', 
                            'Rp ${widget.ticketPrice.toStringAsFixed(0).replaceAllMapped(RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]}.')}'),
                        if (widget.foodPrice > 0)
                          _buildSummaryRow('Makanan & Minuman', 
                              'Rp ${widget.foodPrice.toStringAsFixed(0).replaceAllMapped(RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]}.')}'),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  Text(
                    'Metode Pembayaran',
                    style: GoogleFonts.outfit(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 16),
                  if (_isLoadingMethods)
                    const Center(
                      child: CircularProgressIndicator(color: Color(0xFFE63946)),
                    )
                  else
                    ListView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: _paymentMethods.length,
                      itemBuilder: (context, index) {
                        final method = _paymentMethods[index];
                        final isSelected = _selectedMethodIndex == index;
                        return GestureDetector(
                          onTap: () => setState(() => _selectedMethodIndex = index),
                          child: Container(
                            margin: const EdgeInsets.only(bottom: 12),
                            padding: const EdgeInsets.all(16),
                            decoration: BoxDecoration(
                              color: const Color(0xFF1C1C1C),
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: isSelected 
                                    ? const Color(0xFFE63946) 
                                    : const Color(0xFF2A2A2A),
                                width: isSelected ? 2 : 1,
                              ),
                            ),
                            child: Row(
                              children: [
                                Container(
                                  width: 48,
                                  height: 48,
                                  decoration: BoxDecoration(
                                    borderRadius: BorderRadius.circular(8),
                                    image: DecorationImage(
                                      image: NetworkImage(method['image'] ?? 'https://i.pravatar.cc/100'),
                                      fit: BoxFit.cover,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 16),
                                Expanded(
                                  child: Text(
                                    method['name'] ?? '',
                                    style: GoogleFonts.outfit(
                                      color: Colors.white,
                                      fontSize: 16,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ),
                                Container(
                                  width: 24,
                                  height: 24,
                                  decoration: BoxDecoration(
                                    shape: BoxShape.circle,
                                    color: isSelected 
                                        ? const Color(0xFFE63946) 
                                        : Colors.transparent,
                                    border: Border.all(
                                      color: isSelected 
                                          ? const Color(0xFFE63946) 
                                          : Colors.white30,
                                      width: 2,
                                    ),
                                  ),
                                  child: isSelected
                                      ? const Icon(Icons.check, size: 16, color: Colors.white)
                                      : null,
                                ),
                              ],
                            ),
                          ),
                        );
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
                      Text(
                        'Total Pembayaran',
                        style: GoogleFonts.outfit(
                          color: Colors.white54,
                          fontSize: 14,
                        ),
                      ),
                      Text(
                        'Rp ${_grandTotal.toStringAsFixed(0).replaceAllMapped(RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]}.')}',
                        style: GoogleFonts.outfit(
                          color: const Color(0xFFE63946),
                          fontSize: 20,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: _selectedMethodIndex >= 0 && !_isProcessing
                          ? _createOrder
                          : null,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFFE63946),
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(30),
                        ),
                        elevation: 0,
                      ),
                      child: _isProcessing
                          ? const SizedBox(
                              height: 22,
                              width: 22,
                              child: CircularProgressIndicator(
                                strokeWidth: 2.5,
                                valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                              ),
                            )
                          : Text(
                              'Bayar Sekarang',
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

  Widget _buildSummaryRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: GoogleFonts.outfit(
              color: Colors.white54,
              fontSize: 14,
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: GoogleFonts.outfit(
                color: Colors.white,
                fontSize: 14,
                fontWeight: FontWeight.w600,
              ),
              textAlign: TextAlign.right,
            ),
          ),
        ],
      ),
    );
  }
}
