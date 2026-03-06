import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../models/film_model.dart';
import '../../models/showtime_model.dart';
import '../../services/api_service.dart';
import '../seat/seat_selection_screen.dart';

class ShowtimeSelectionScreen extends StatefulWidget {
  final Film film;

  const ShowtimeSelectionScreen({
    super.key,
    required this.film,
  });

  @override
  State<ShowtimeSelectionScreen> createState() =>
      _ShowtimeSelectionScreenState();
}

class _ShowtimeSelectionScreenState extends State<ShowtimeSelectionScreen> {
  late final ApiService _apiService;
  List<Showtime> _showtimes = [];
  bool _isLoading = true;
  DateTime? _selectedDate;
  Showtime? _selectedShowtime;

  @override
  void initState() {
    super.initState();
    _apiService = ApiService();
    _loadShowtimes();
  }

  Future<void> _loadShowtimes() async {
    try {
      setState(() {
        _isLoading = true;
      });
      final response =
          await _apiService.dio.get('/showtimes?film_id=${widget.film.id}');
      final List<dynamic> data = response.data is List ? response.data : [];
      setState(() {
        _showtimes = data.map((e) => Showtime.fromJson(e)).toList();
        if (_uniqueDates.isNotEmpty) {
          _selectedDate = _uniqueDates.first;
        }
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Gagal memuat jadwal: $e')),
        );
      }
    }
  }

  List<DateTime> get _uniqueDates {
    final dates =
        _showtimes.map((s) => DateUtils.dateOnly(s.showDate)).toSet().toList();
    dates.sort((a, b) => a.compareTo(b));
    return dates;
  }

  List<Showtime> get _filteredShowtimes {
    if (_selectedDate == null) return [];
    return _showtimes
        .where((s) =>
            DateUtils.dateOnly(s.showDate) ==
            DateUtils.dateOnly(_selectedDate!))
        .toList()
      ..sort((a, b) => a.showTime.compareTo(b.showTime));
  }

  String _formatPrice(double price) =>
      'Rp ${(price / 1000).toStringAsFixed(0)}.000';

  String _formatTime(DateTime dt) =>
      '${dt.hour.toString().padLeft(2, '0')}:${dt.minute.toString().padLeft(2, '0')}';

  String _formatDayName(DateTime dt) {
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    return days[dt.weekday % 7];
  }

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

  Color _getRatingColor(String rating) {
    switch (rating.toUpperCase()) {
      case 'SU':
        return const Color(0xFF4CAF50);
      case '13+':
        return const Color(0xFF2196F3);
      case '17+':
        return const Color(0xFFFFA726);
      case '21+':
        return const Color(0xFFE52B2B);
      default:
        return const Color(0xFF757575);
    }
  }

  Map<String, dynamic> _getStudioType(String? studioName) {
    if (studioName == null) {
      return {
        'label': 'Regular 2D',
        'color': const Color(0xFF2196F3),
        'icon': Icons.movie_outlined
      };
    }
    final name = studioName.toLowerCase();
    if (name.contains('premiere') || name.contains('premier')) {
      return {
        'label': 'Premiere',
        'color': const Color(0xFFFFD700),
        'icon': Icons.star_outlined
      };
    } else if (name.contains('gold') ||
        name.contains('vip') ||
        name.contains('platinum')) {
      return {
        'label': 'Gold Class VIP',
        'color': const Color(0xFFFFAA00),
        'icon': Icons.workspace_premium_outlined
      };
    } else if (name.contains('imax')) {
      return {
        'label': 'IMAX',
        'color': const Color(0xFF00BCD4),
        'icon': Icons.hd_outlined
      };
    } else if (name.contains('4dx') || name.contains('4d')) {
      return {
        'label': '4DX',
        'color': const Color(0xFF9C27B0),
        'icon': Icons.vrpano_outlined
      };
    } else if (name.contains('3d')) {
      return {
        'label': 'Regular 3D',
        'color': const Color(0xFF4CAF50),
        'icon': Icons.threed_rotation_outlined
      };
    } else {
      return {
        'label': 'Regular 2D',
        'color': const Color(0xFF2196F3),
        'icon': Icons.movie_outlined
      };
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0A0A0A),
      bottomNavigationBar: _buildStickyBottomBar(),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0A0A0A),
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => Navigator.pop(context),
        ),
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Pilih Jam Tayang',
              style: GoogleFonts.inter(
                color: Colors.white,
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            Text(
              widget.film.title,
              style: GoogleFonts.inter(
                color: const Color(0xFFA0A0A0),
                fontSize: 12,
              ),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
      ),
      body: Column(
        children: [
          // Film Mini Info Card
          _buildFilmInfoCard(),

          // Date Selector
          _buildDateSelector(),

          // Showtimes List
          Expanded(
            child: _buildShowtimesList(),
          ),
        ],
      ),
    );
  }

  Widget _buildFilmInfoCard() {
    return Container(
      margin: const EdgeInsets.fromLTRB(16, 12, 16, 0),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF1C1C1C),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        children: [
          // Poster Thumbnail
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: widget.film.posterUrl != null
                ? Image.network(
                    widget.film.posterUrl!,
                    width: 60,
                    height: 80,
                    fit: BoxFit.cover,
                    errorBuilder: (context, error, stackTrace) =>
                        _buildPosterPlaceholder(),
                  )
                : _buildPosterPlaceholder(),
          ),

          // Film Info
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(left: 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Title
                  Text(
                    widget.film.title,
                    style: GoogleFonts.inter(
                      color: Colors.white,
                      fontSize: 15,
                      fontWeight: FontWeight.bold,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 4),

                  // Genre
                  if (widget.film.genre != null &&
                      widget.film.genre!.isNotEmpty)
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: const Color(0xFF2A2A2A),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: Text(
                              widget.film.genre!,
                              style: GoogleFonts.inter(
                                color: Colors.white,
                                fontSize: 11,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  const SizedBox(height: 4),

                  // Rating and Duration
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: _getRatingColor(widget.film.rating),
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: Text(
                          widget.film.rating,
                          style: GoogleFonts.inter(
                            color: Colors.white,
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        '${widget.film.duration} min',
                        style: GoogleFonts.inter(
                          color: const Color(0xFFA0A0A0),
                          fontSize: 11,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPosterPlaceholder() {
    return Container(
      width: 60,
      height: 80,
      decoration: BoxDecoration(
        color: const Color(0xFF2A2A2A),
        borderRadius: BorderRadius.circular(8),
      ),
      child: const Icon(
        Icons.movie,
        color: Color(0xFF5A5A5A),
        size: 32,
      ),
    );
  }

  Widget _buildDateSelector() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 20, 16, 12),
          child: Row(
            children: [
              Container(
                padding: const EdgeInsets.only(left: 12),
                decoration: const BoxDecoration(
                  border: Border(
                    left: BorderSide(color: Color(0xFFE52B2B), width: 3),
                  ),
                ),
                child: Text(
                  'Pilih Tanggal',
                  style: GoogleFonts.inter(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
              ),
              const Spacer(),
              Text(
                '${_uniqueDates.length} hari tersedia',
                style: GoogleFonts.inter(
                  fontSize: 12,
                  color: Colors.grey[600],
                ),
              ),
            ],
          ),
        ),
        SizedBox(
          height: 88,
          child: _isLoading
              ? ListView.builder(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: 5,
                  itemBuilder: (_, __) => Container(
                    width: 64,
                    margin: const EdgeInsets.only(right: 10),
                    decoration: BoxDecoration(
                      color: const Color(0xFF1C1C1C),
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                )
              : _uniqueDates.isEmpty
                  ? Center(
                      child: Text(
                        'Tidak ada jadwal',
                        style: GoogleFonts.inter(
                          color: Colors.grey[600],
                          fontSize: 13,
                        ),
                      ),
                    )
                  : ListView.builder(
                      scrollDirection: Axis.horizontal,
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      itemCount: _uniqueDates.length,
                      itemBuilder: (context, index) {
                        final date = _uniqueDates[index];
                        final isSelected = _selectedDate != null &&
                            DateUtils.dateOnly(date) ==
                                DateUtils.dateOnly(_selectedDate!);
                        final isToday = DateUtils.dateOnly(date) ==
                            DateUtils.dateOnly(DateTime.now());
                        final isTomorrow = DateUtils.dateOnly(date) ==
                            DateUtils.dateOnly(
                                DateTime.now().add(const Duration(days: 1)));

                        return GestureDetector(
                          onTap: () {
                            setState(() {
                              _selectedDate = date;
                              _selectedShowtime = null; // reset on date change
                            });
                          },
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 200),
                            width: 64,
                            margin: const EdgeInsets.only(right: 10),
                            decoration: BoxDecoration(
                              color: isSelected
                                  ? const Color(0xFFE52B2B)
                                  : const Color(0xFF1C1C1C),
                              borderRadius: BorderRadius.circular(14),
                              border: Border.all(
                                color: isSelected
                                    ? const Color(0xFFE52B2B)
                                    : isToday
                                        ? const Color(0xFFE52B2B)
                                            .withValues(alpha: 0.4)
                                        : const Color(0xFF2A2A2A),
                                width: isToday && !isSelected ? 1.5 : 1,
                              ),
                              boxShadow: isSelected
                                  ? [
                                      BoxShadow(
                                        color: const Color(0xFFE52B2B)
                                            .withValues(alpha: 0.3),
                                        blurRadius: 8,
                                        offset: const Offset(0, 4),
                                      ),
                                    ]
                                  : null,
                            ),
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                // Day label
                                Text(
                                  isToday
                                      ? 'Hari Ini'
                                      : isTomorrow
                                          ? 'Besok'
                                          : _formatDayName(date),
                                  style: GoogleFonts.inter(
                                    fontSize: isToday || isTomorrow ? 9 : 11,
                                    fontWeight: FontWeight.w500,
                                    color: isSelected
                                        ? Colors.white70
                                        : isToday
                                            ? const Color(0xFFE52B2B)
                                            : Colors.grey[500],
                                  ),
                                ),
                                const SizedBox(height: 4),
                                // Date number
                                Text(
                                  '${date.day}',
                                  style: GoogleFonts.inter(
                                    fontSize: 22,
                                    fontWeight: FontWeight.w800,
                                    color: isSelected
                                        ? Colors.white
                                        : Colors.white,
                                    height: 1,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                // Month
                                Text(
                                  _formatMonthShort(date),
                                  style: GoogleFonts.inter(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w400,
                                    color: isSelected
                                        ? Colors.white70
                                        : Colors.grey[600],
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
        ),
      ],
    );
  }

  Widget _buildShowtimesList() {
    // Group showtimes by studio
    Map<String, List<Showtime>> groupedByStudio = {};
    for (final showtime in _filteredShowtimes) {
      final studioName = showtime.studio?.name ?? 'Studio';
      groupedByStudio.putIfAbsent(studioName, () => []).add(showtime);
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 12),
          child: Row(
            children: [
              Container(
                padding: const EdgeInsets.only(left: 12),
                decoration: const BoxDecoration(
                  border: Border(
                    left: BorderSide(color: Color(0xFFE52B2B), width: 3),
                  ),
                ),
                child: Text(
                  'Jadwal Tayang',
                  style: GoogleFonts.inter(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
              ),
              const Spacer(),
              if (_filteredShowtimes.isNotEmpty)
                Text(
                  '${_filteredShowtimes.length} jadwal',
                  style: GoogleFonts.inter(
                    fontSize: 12,
                    color: Colors.grey[600],
                  ),
                ),
            ],
          ),
        ),
        Expanded(
          child: _isLoading
              ? const Center(
                  child: CircularProgressIndicator(
                    valueColor:
                        AlwaysStoppedAnimation<Color>(Color(0xFFE52B2B)),
                  ),
                )
              : _filteredShowtimes.isEmpty
                  ? Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Icon(
                            Icons.movie_creation_outlined,
                            size: 64,
                            color: Color(0xFF3A3A3A),
                          ),
                          const SizedBox(height: 16),
                          Text(
                            'Tidak ada jadwal tersedia',
                            style: GoogleFonts.inter(
                              color: const Color(0xFF6B6B6B),
                              fontSize: 14,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            'Coba pilih tanggal lain',
                            style: GoogleFonts.inter(
                              color: const Color(0xFF4A4A4A),
                              fontSize: 12,
                            ),
                          ),
                        ],
                      ),
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
                      itemCount: groupedByStudio.length,
                      itemBuilder: (context, index) {
                        final studioName =
                            groupedByStudio.keys.elementAt(index);
                        final showtimes = groupedByStudio[studioName]!;
                        return _buildStudioCard(studioName, showtimes);
                      },
                    ),
        ),
      ],
    );
  }

  Widget _buildStudioCard(String studioName, List<Showtime> showtimes) {
    final firstShowtime = showtimes.first;
    final studioType = _getStudioType(studioName);
    final typeLabel = studioType['label'] as String;
    final typeColor = studioType['color'] as Color;
    final typeIcon = studioType['icon'] as IconData;
    final minPrice =
        showtimes.map((s) => s.price).reduce((a, b) => a < b ? a : b);

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      decoration: BoxDecoration(
        color: const Color(0xFF1C1C1C),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color(0xFF2A2A2A), width: 1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Studio Type Header
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            decoration: BoxDecoration(
              color: typeColor.withValues(alpha: 0.08),
              borderRadius: const BorderRadius.only(
                topLeft: Radius.circular(16),
                topRight: Radius.circular(16),
              ),
              border: Border(
                bottom: BorderSide(
                    color: typeColor.withValues(alpha: 0.15), width: 1),
              ),
            ),
            child: Row(
              children: [
                Icon(typeIcon, color: typeColor, size: 15),
                const SizedBox(width: 8),
                Text(
                  typeLabel,
                  style: GoogleFonts.inter(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: typeColor,
                  ),
                ),
                const SizedBox(width: 8),
                Container(
                  width: 4,
                  height: 4,
                  decoration: BoxDecoration(
                    color: Colors.grey[700],
                    shape: BoxShape.circle,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    studioName,
                    style: GoogleFonts.inter(
                      fontSize: 12,
                      color: Colors.grey[500],
                    ),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                // Seats count
                Icon(Icons.event_seat_outlined,
                    color: Colors.grey[600], size: 12),
                const SizedBox(width: 4),
                Text(
                  '${firstShowtime.studio?.totalSeats ?? 0} kursi',
                  style: GoogleFonts.inter(
                    fontSize: 11,
                    color: Colors.grey[600],
                  ),
                ),
              ],
            ),
          ),

          // Price Info
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
            child: Row(
              children: [
                const Icon(
                  Icons.confirmation_number_outlined,
                  color: Color(0xFFE52B2B),
                  size: 13,
                ),
                const SizedBox(width: 6),
                Text(
                  'Mulai ',
                  style: GoogleFonts.inter(
                    fontSize: 12,
                    color: Colors.grey[500],
                  ),
                ),
                Text(
                  _formatPrice(minPrice),
                  style: GoogleFonts.inter(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
                Text(
                  ' / kursi',
                  style: GoogleFonts.inter(
                    fontSize: 11,
                    color: Colors.grey[600],
                  ),
                ),
              ],
            ),
          ),

          // Time Pills
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
            child: Wrap(
              spacing: 10,
              runSpacing: 10,
              children: showtimes
                  .map((showtime) => _buildTimePill(showtime))
                  .toList(),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTimePill(Showtime showtime) {
    final isAvailable = showtime.status.toLowerCase() == 'available' ||
        showtime.status.toLowerCase() == 'tersedia';
    final isSelected =
        _selectedShowtime != null && _selectedShowtime!.id == showtime.id;

    return GestureDetector(
      onTap: isAvailable
          ? () {
              setState(() {
                // Toggle selection
                if (isSelected) {
                  _selectedShowtime = null;
                } else {
                  _selectedShowtime = showtime;
                }
              });
            }
          : null,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        decoration: BoxDecoration(
          color: isSelected
              ? const Color(0xFFE52B2B)
              : isAvailable
                  ? const Color(0xFFE52B2B).withValues(alpha: 0.12)
                  : const Color(0xFF2A2A2A),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: isSelected
                ? const Color(0xFFE52B2B)
                : isAvailable
                    ? const Color(0xFFE52B2B).withValues(alpha: 0.5)
                    : const Color(0xFF3A3A3A),
            width: isSelected ? 2 : 1.5,
          ),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: const Color(0xFFE52B2B).withValues(alpha: 0.4),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ]
              : null,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Time
            Text(
              _formatTime(showtime.showTime),
              style: GoogleFonts.inter(
                fontSize: 15,
                fontWeight: FontWeight.w800,
                color: isSelected
                    ? Colors.white
                    : isAvailable
                        ? const Color(0xFFE52B2B)
                        : const Color(0xFF5A5A5A),
              ),
            ),
            const SizedBox(height: 4),
            // Price
            Text(
              _formatPrice(showtime.price),
              style: GoogleFonts.inter(
                fontSize: 10,
                fontWeight: FontWeight.w500,
                color: isSelected
                    ? Colors.white70
                    : isAvailable
                        ? Colors.white70
                        : const Color(0xFF4A4A4A),
              ),
            ),
            const SizedBox(height: 4),
            // Status dot
            Container(
              width: 6,
              height: 6,
              decoration: BoxDecoration(
                color: isSelected
                    ? Colors.white
                    : isAvailable
                        ? const Color(0xFF4CAF50)
                        : const Color(0xFFE52B2B),
                shape: BoxShape.circle,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStickyBottomBar() {
    final hasSelection = _selectedShowtime != null;
    final studioType =
        hasSelection ? _getStudioType(_selectedShowtime!.studio?.name) : null;

    final String summaryText = hasSelection && _selectedDate != null
        ? '${_formatMonthShort(_selectedDate!)} ${_selectedDate!.day} • ${_formatTime(_selectedShowtime!.showTime)} • ${studioType?['label'] ?? 'Studio'}'
        : '';

    return AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
      decoration: BoxDecoration(
        color: const Color(0xFF141414),
        border: const Border(
          top: BorderSide(color: Color(0xFF2A2A2A), width: 1),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.4),
            blurRadius: 12,
            offset: const Offset(0, -4),
          ),
        ],
      ),
      child: hasSelection
          ? Row(
              children: [
                // Selected showtime info
                Expanded(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Summary info
                      Text(
                        summaryText,
                        style: GoogleFonts.inter(
                          fontSize: 12,
                          color: Colors.white54,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                      const SizedBox(height: 4),
                      // Time + Price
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
                            _formatPrice(_selectedShowtime!.price),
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
                // Select Seats button
                ElevatedButton(
                  onPressed: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => SeatSelectionScreen(
                          showtime: _selectedShowtime!,
                        ),
                      ),
                    );
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFFE63946),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(
                        horizontal: 24, vertical: 14),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(30),
                    ),
                    elevation: 0,
                  ),
                  child: Text(
                    'Select Seats ->',
                    style: GoogleFonts.inter(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ],
            )
          : SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: null,
                icon: const Icon(Icons.event_seat_outlined, size: 18),
                label: Text(
                  'Pilih Jam Tayang Terlebih Dahulu',
                  style: GoogleFonts.inter(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF2A2A2A),
                  foregroundColor: const Color(0xFF6B6B6B),
                  disabledBackgroundColor: const Color(0xFF2A2A2A),
                  disabledForegroundColor: const Color(0xFF6B6B6B),
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
              ),
            ),
    );
  }
}
