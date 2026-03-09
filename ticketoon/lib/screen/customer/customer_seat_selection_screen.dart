import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../models/film_model.dart';
import 'customer_food_selection_screen.dart';

class CustomerSeatSelectionScreen extends StatefulWidget {
  final Film film;
  final dynamic showtime;

  const CustomerSeatSelectionScreen({
    super.key,
    required this.film,
    required this.showtime,
  });

  @override
  State<CustomerSeatSelectionScreen> createState() => _CustomerSeatSelectionScreenState();
}

class _CustomerSeatSelectionScreenState extends State<CustomerSeatSelectionScreen> {
  final int _totalSeats = 40;
  final int _seatsPerRow = 8;
  List<bool> _selectedSeats = [];
  List<bool> _occupiedSeats = [];
  int _selectedCount = 0;
  final double _seatPrice = 50000;

  @override
  void initState() {
    super.initState();
    _selectedSeats = List.filled(_totalSeats, false);
    _occupiedSeats = List.generate(_totalSeats, (index) => (index + 5) % 7 == 0);
  }

  void _toggleSeat(int index) {
    if (_occupiedSeats[index]) return;
    setState(() {
      _selectedSeats[index] = !_selectedSeats[index];
      _selectedCount = _selectedSeats.where((s) => s).length;
    });
  }

  double get _totalPrice => _selectedCount * _seatPrice;

  String _getSeatLabel(int index) {
    final row = String.fromCharCode(65 + (index ~/ _seatsPerRow));
    final col = (index % _seatsPerRow) + 1;
    return '$row$col';
  }

  List<int> get _selectedSeatIndices {
    final indices = <int>[];
    for (int i = 0; i < _totalSeats; i++) {
      if (_selectedSeats[i]) indices.add(i);
    }
    return indices;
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
          'Pilih Kursi',
          style: GoogleFonts.outfit(
            color: Colors.white,
            fontWeight: FontWeight.w700,
          ),
        ),
        centerTitle: true,
      ),
      body: Column(
        children: [
          Container(
            margin: const EdgeInsets.all(20),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF1C1C1C),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Container(
                      width: 24,
                      height: 24,
                      decoration: BoxDecoration(
                        color: const Color(0xFF2A2A2A),
                        borderRadius: BorderRadius.circular(6),
                        border: Border.all(color: Colors.white30),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      'Tersedia',
                      style: GoogleFonts.outfit(color: Colors.white70, fontSize: 12),
                    ),
                    const SizedBox(width: 24),
                    Container(
                      width: 24,
                      height: 24,
                      decoration: BoxDecoration(
                        color: const Color(0xFFE63946),
                        borderRadius: BorderRadius.circular(6),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      'Dipilih',
                      style: GoogleFonts.outfit(color: Colors.white70, fontSize: 12),
                    ),
                    const SizedBox(width: 24),
                    Container(
                      width: 24,
                      height: 24,
                      decoration: BoxDecoration(
                        color: Colors.white12,
                        borderRadius: BorderRadius.circular(6),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      'Terisi',
                      style: GoogleFonts.outfit(color: Colors.white70, fontSize: 12),
                    ),
                  ],
                ),
                const SizedBox(height: 20),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(vertical: 8),
                  decoration: BoxDecoration(
                    color: const Color(0xFF2A2A2A),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Center(
                    child: Text(
                      'LAYAR',
                      style: GoogleFonts.outfit(
                        color: Colors.white38,
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        letterSpacing: 4,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: Center(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 8,
                    crossAxisSpacing: 8,
                    mainAxisSpacing: 8,
                    childAspectRatio: 1,
                  ),
                  itemCount: _totalSeats,
                  itemBuilder: (context, index) {
                    final isSelected = _selectedSeats[index];
                    final isOccupied = _occupiedSeats[index];
                    return GestureDetector(
                      onTap: () => _toggleSeat(index),
                      child: Container(
                        decoration: BoxDecoration(
                          color: isOccupied
                              ? Colors.white12
                              : isSelected
                                  ? const Color(0xFFE63946)
                                  : const Color(0xFF2A2A2A),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(
                            color: isOccupied
                                ? Colors.white10
                                : isSelected
                                    ? const Color(0xFFE63946)
                                    : Colors.white30,
                          ),
                        ),
                        child: Center(
                          child: Text(
                            _getSeatLabel(index),
                            style: GoogleFonts.outfit(
                              color: isOccupied
                                  ? Colors.white24
                                  : Colors.white,
                              fontSize: 10,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ),
                    );
                  },
                ),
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
                            '$_selectedCount kursi dipilih',
                            style: GoogleFonts.outfit(
                              color: Colors.white,
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          if (_selectedCount > 0)
                            Text(
                              _selectedSeatIndices.map((i) => _getSeatLabel(i)).join(', '),
                              style: GoogleFonts.outfit(
                                color: Colors.white54,
                                fontSize: 12,
                              ),
                            ),
                        ],
                      ),
                      Text(
                        'Rp ${_totalPrice.toStringAsFixed(0).replaceAllMapped(RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]}.')}',
                        style: GoogleFonts.outfit(
                          color: Colors.white,
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: _selectedCount > 0
                          ? () {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => CustomerFoodSelectionScreen(
                                    film: widget.film,
                                    showtime: widget.showtime,
                                    selectedSeats: _selectedSeatIndices,
                                    seatLabels: _selectedSeatIndices.map((i) => _getSeatLabel(i)).toList(),
                                    totalPrice: _totalPrice,
                                  ),
                                ),
                              );
                            }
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
                      child: Text(
                        'Lanjut',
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
}
