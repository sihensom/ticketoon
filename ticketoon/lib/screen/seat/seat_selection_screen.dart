import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../models/showtime_model.dart';
import '../../models/seat_model.dart';
import '../../services/api_service.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;
import '../../config/api_config.dart';
import '../order/order_confirmation_screen.dart';

class SeatSelectionScreen extends StatefulWidget {
  final Showtime showtime;

  const SeatSelectionScreen({super.key, required this.showtime});

  @override
  State<SeatSelectionScreen> createState() => _SeatSelectionScreenState();
}

class _SeatSelectionScreenState extends State<SeatSelectionScreen> {
  final ApiService _apiService = ApiService();
  io.Socket? _socket;

  List<Seat> _seats = [];
  final Set<int> _selectedSeatIds = {};
  bool _isLoading = true;

  static const Color _accentRed = Color(0xFFE63946);

  @override
  void initState() {
    super.initState();
    _connectSocket();
    _loadSeats();
  }

  @override
  void dispose() {
    _socket?.disconnect();
    super.dispose();
  }

  void _connectSocket() {
    _socket = io.io(ApiConfig.socketUrl, <String, dynamic>{
      'transports': ['websocket'],
      'autoConnect': false,
    });

    _socket!.connect();

    _socket!.onConnect((_) {
      debugPrint('Socket Connected');
      _socket!.emit('joinShowtime', widget.showtime.id);
    });

    _socket!.on('seats:updated', (data) {
      if (!mounted) return;
      debugPrint('Seats Updated: $data');

      // Update seat status in real-time
      List<dynamic> updates = data;
      setState(() {
        for (var update in updates) {
          int index = _seats.indexWhere((s) => s.id == update['id']);
          if (index != -1) {
            String newStatus = update['status'];

            // If selected seat becomes booked by someone else, deselect it
            if (_selectedSeatIds.contains(_seats[index].id) &&
                newStatus == 'booked') {
              _selectedSeatIds.remove(_seats[index].id);
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  backgroundColor: const Color(0xFF1C1C1C),
                  content: Text(
                    'Seating status updated: A selected seat was just booked by someone else!',
                    style: GoogleFonts.inter(color: Colors.white),
                  ),
                ),
              );
            }

            _seats[index] = _seats[index].copyWith(status: newStatus);
          }
        }
      });
    });
  }

  Future<void> _loadSeats() async {
    try {
      // 1. Get layout
      final studioRes = await _apiService.dio
          .get('/seats/studio/${widget.showtime.studioId}');
      List<Seat> allSeats = (studioRes.data['data'] as List)
          .map((json) => Seat.fromJson(json))
          .toList();

      // 2. Get status for this showtime
      final statusRes =
          await _apiService.dio.get('/showtimes/${widget.showtime.id}/seats');
      List<dynamic> bookedSeats = statusRes.data['data'];

      // Merge status
      for (var booked in bookedSeats) {
        int index = allSeats.indexWhere((s) => s.id == booked['seat_id']);
        if (index != -1) {
          allSeats[index] = allSeats[index].copyWith(status: booked['status']);
        }
      }

      setState(() {
        _seats = allSeats;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            backgroundColor: const Color(0xFF1C1C1C),
            content: Text(
              'Failed to load seats',
              style: GoogleFonts.inter(color: Colors.white),
            ),
          ),
        );
      }
    }
  }

  void _toggleSeat(int id) {
    setState(() {
      if (_selectedSeatIds.contains(id)) {
        _selectedSeatIds.remove(id);
      } else {
        _selectedSeatIds.add(id);
      }
    });
  }

  String _formatTime(DateTime dt) =>
      '${dt.hour.toString().padLeft(2, '0')}:${dt.minute.toString().padLeft(2, '0')}';

  String _formatPrice(double price) =>
      'Rp ${(price / 1000).toStringAsFixed(0)}.000';

  String _formatMonthShort(DateTime dt) {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'Mei',
      'Jun',
      'Jul',
      'Agu',
      'Sep',
      'Okt',
      'Nov',
      'Des'
    ];
    return months[dt.month - 1];
  }

  Widget _buildScreenIndicator() {
    return Column(
      children: [
        const SizedBox(height: 24),
        // Screen glow effect
        Container(
          margin: const EdgeInsets.symmetric(horizontal: 40),
          height: 4,
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              colors: [
                Colors.transparent,
                Color(0xFFE63946),
                Colors.transparent
              ],
            ),
            borderRadius: BorderRadius.circular(2),
            boxShadow: [
              BoxShadow(
                color: const Color(0xFFE63946).withValues(alpha: 0.6),
                blurRadius: 12,
                spreadRadius: 2,
              ),
            ],
          ),
        ),
        const SizedBox(height: 8),
        Text(
          'SCREEN AREA',
          style: GoogleFonts.inter(
            fontSize: 10,
            letterSpacing: 4,
            color: Colors.white54,
            fontWeight: FontWeight.w600,
          ),
        ),
        const SizedBox(height: 16),
      ],
    );
  }

  Widget _buildLegend() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 16),
      decoration: BoxDecoration(
        color: const Color(0xFF1C1C1C),
        borderRadius: BorderRadius.circular(30),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          _buildLegendItem(
              color: const Color(0xFF111111),
              border: const Color(0xFF4CAF50),
              label: 'Available'),
          const SizedBox(width: 16),
          _buildLegendItem(
              color: const Color(0xFF2A2A2A),
              border: const Color(0xFF3A3A3A),
              label: 'Occupied'),
          const SizedBox(width: 16),
          _buildLegendItem(
              color: const Color(0xFFE63946),
              border: const Color(0xFFE63946),
              label: 'Selected'),
        ],
      ),
    );
  }

  Widget _buildLegendItem(
      {required Color color, required Color border, required String label}) {
    return Row(
      children: [
        Container(
          width: 14,
          height: 14,
          decoration: BoxDecoration(
            color: color,
            borderRadius: BorderRadius.circular(4),
            border: Border.all(color: border, width: 1.5),
          ),
        ),
        const SizedBox(width: 6),
        Text(
          label,
          style: GoogleFonts.inter(
            fontSize: 10,
            color: Colors.white70,
            fontWeight: FontWeight.w500,
          ),
        ),
      ],
    );
  }

  Widget _buildSeatGrid() {
    if (_seats.isEmpty) {
      return const Center(
        child: CircularProgressIndicator(
          valueColor: AlwaysStoppedAnimation<Color>(Color(0xFFE63946)),
        ),
      );
    }

    // Group seats by row
    final Map<String, List<Seat>> seatsByRow = {};
    for (final seat in _seats) {
      seatsByRow.putIfAbsent(seat.rowLabel, () => []).add(seat);
    }
    final rows = seatsByRow.keys.toList()..sort();

    return SingleChildScrollView(
      scrollDirection: Axis.vertical,
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
          child: Column(
            children: rows.map((row) {
              final rowSeats = seatsByRow[row]!
                ..sort((a, b) => a.seatNumber.compareTo(b.seatNumber));
              return Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Row(
                  children: [
                    // Row Label Left
                    SizedBox(
                      width: 20,
                      child: Text(
                        row,
                        style: GoogleFonts.inter(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: Colors.grey[600],
                        ),
                        textAlign: TextAlign.center,
                      ),
                    ),
                    const SizedBox(width: 12),
                    // Seats in row
                    ..._buildRowSeatsWithGap(rowSeats),
                  ],
                ),
              );
            }).toList(),
          ),
        ),
      ),
    );
  }

  List<Widget> _buildRowSeatsWithGap(List<Seat> rowSeats) {
    List<Widget> children = [];
    int midPoint = (rowSeats.length / 2).ceil();
    for (int i = 0; i < rowSeats.length; i++) {
      if (i == midPoint && rowSeats.length > 5) {
        children.add(const SizedBox(width: 24)); // Aisle gap
      }
      children.add(_buildSeatCell(rowSeats[i]));
    }
    return children;
  }

  Widget _buildSeatCell(Seat seat) {
    final isBooked = seat.status == 'booked' || seat.status == 'paid';
    final isSelected = _selectedSeatIds.contains(seat.id);

    Color bgColor;
    Color borderColor;
    Color labelColor;

    if (isBooked) {
      bgColor = const Color(0xFF2A2A2A);
      borderColor = const Color(0xFF3A3A3A);
      labelColor = const Color(0xFF4A4A4A);
    } else if (isSelected) {
      bgColor = const Color(0xFFE63946);
      borderColor = const Color(0xFFE63946);
      labelColor = Colors.white;
    } else {
      bgColor = const Color(0xFF111111);
      borderColor = const Color(0xFF4CAF50);
      labelColor = Colors.white70;
    }

    return GestureDetector(
      onTap: isBooked ? null : () => _toggleSeat(seat.id),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        width: 32,
        height: 32,
        margin: const EdgeInsets.only(right: 8),
        decoration: BoxDecoration(
          color: bgColor,
          borderRadius: BorderRadius.circular(6),
          border: Border.all(color: borderColor, width: 1.5),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: const Color(0xFFE63946).withValues(alpha: 0.4),
                    blurRadius: 6,
                    spreadRadius: 1,
                  ),
                ]
              : null,
        ),
        child: Center(
          child: Text(
            '${seat.seatNumber}',
            style: GoogleFonts.inter(
              fontSize: 10,
              fontWeight: FontWeight.w600,
              color: labelColor,
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildStickyBottomBar() {
    final selectedSeats =
        _seats.where((s) => _selectedSeatIds.contains(s.id)).toList();
    final totalPrice = selectedSeats.length * widget.showtime.price;
    final hasSelection = selectedSeats.isNotEmpty;

    final seatCodes =
        selectedSeats.map((s) => '${s.rowLabel}${s.seatNumber}').join(', ');

    return Container(
      padding: const EdgeInsets.fromLTRB(20, 16, 20, 28),
      decoration: BoxDecoration(
        color: const Color(0xFF141414),
        border: const Border(
          top: BorderSide(color: Color(0xFF2A2A2A), width: 1),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.5),
            blurRadius: 16,
            offset: const Offset(0, -4),
          ),
        ],
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (hasSelection)
                  Text(
                    '${selectedSeats.length} Tickets ($seatCodes)',
                    style: GoogleFonts.inter(
                      fontSize: 12,
                      color: Colors.white54,
                      fontWeight: FontWeight.w500,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  )
                else
                  Text(
                    'No seats selected',
                    style: GoogleFonts.inter(
                      fontSize: 12,
                      color: Colors.white54,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                const SizedBox(height: 4),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.baseline,
                  textBaseline: TextBaseline.alphabetic,
                  children: [
                    Text(
                      'Total ',
                      style: GoogleFonts.inter(
                        fontSize: 12,
                        color: Colors.white54,
                      ),
                    ),
                    Text(
                      _formatPrice(totalPrice),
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
          ),
          const SizedBox(width: 16),
          ElevatedButton(
            onPressed: hasSelection
                ? () {
                    final selectedSeatsList = _seats
                        .where((s) => _selectedSeatIds.contains(s.id))
                        .toList();
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (_) => OrderConfirmationScreen(
                          showtime: widget.showtime,
                          selectedSeats: selectedSeatsList,
                        ),
                      ),
                    );
                  }
                : null,
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFFE63946),
              foregroundColor: Colors.white,
              disabledBackgroundColor: const Color(0xFF2A2A2A),
              disabledForegroundColor: const Color(0xFF6B6B6B),
              padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 24),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(30),
              ),
              elevation: 0,
            ),
            child: Text(
              'Proceed ->',
              style: GoogleFonts.inter(
                fontSize: 14,
                fontWeight: FontWeight.w700,
              ),
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF141414),
      appBar: AppBar(
        backgroundColor: const Color(0xFF141414),
        elevation: 0,
        iconTheme: const IconThemeData(color: Colors.white),
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              widget.showtime.film?.title ?? 'Seat Selection',
              style: GoogleFonts.inter(
                fontSize: 16,
                fontWeight: FontWeight.w700,
                color: Colors.white,
              ),
            ),
            Text(
              '${_formatMonthShort(widget.showtime.showDate)} ${widget.showtime.showDate.day} • ${_formatTime(widget.showtime.showTime)} • ${widget.showtime.studio?.name ?? 'Studio'}',
              style: GoogleFonts.inter(
                fontSize: 12,
                color: Colors.grey[500],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: _buildStickyBottomBar(),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: _accentRed),
            )
          : Column(
              children: [
                // Screen Indicator
                _buildScreenIndicator(),

                // Legend
                _buildLegend(),

                // Seat Grid
                Expanded(
                  child: Center(child: _buildSeatGrid()),
                ),
              ],
            ),
    );
  }
}
