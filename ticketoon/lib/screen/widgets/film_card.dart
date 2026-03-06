import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../models/film_model.dart';

class FilmCard extends StatelessWidget {
  final Film film;
  final VoidCallback onTap;

  const FilmCard({super.key, required this.film, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: const EdgeInsets.only(bottom: 20),
        decoration: BoxDecoration(
          color: const Color(0xFF1F1A1C),
          borderRadius: BorderRadius.circular(16),
        ),
        clipBehavior: Clip.antiAlias,
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Left: Poster
            SizedBox(
              width: 120,
              height: 180,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  film.posterUrl != null && film.posterUrl!.isNotEmpty
                      ? Image.network(
                          film.posterUrl!,
                          fit: BoxFit.cover,
                          errorBuilder: (context, error, stackTrace) =>
                              _buildPlaceholder(),
                        )
                      : _buildPlaceholder(),
                  // Rating Badge
                  Positioned(
                    top: 8,
                    left: 8,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(
                        color: _getRatingColor(film.rating),
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        film.rating,
                        style: GoogleFonts.inter(
                          color: Colors.white,
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),

            // Right: Details
            Expanded(
              child: Padding(
                padding: const EdgeInsets.all(12.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      film.title,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: GoogleFonts.inter(
                        color: Colors.white,
                        fontSize: 14,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Icon(Icons.access_time,
                            color: Colors.white54, size: 12),
                        const SizedBox(width: 4),
                        Text(
                          '${film.duration}m',
                          style: GoogleFonts.inter(
                              color: Colors.white54, fontSize: 11),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Text(
                            film.genre ?? 'General',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.inter(
                                color: Colors.white54, fontSize: 11),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),

                    // Showtimes Pill placeholders
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        _buildShowtimePill('10:00', isSelected: false),
                        _buildShowtimePill('13:30', isSelected: true),
                        _buildShowtimePill('16:45', isSelected: false),
                      ],
                    ),
                    const SizedBox(height: 12),

                    // Price
                    Row(
                      children: [
                        Text(
                          'Start from',
                          style: GoogleFonts.inter(
                              color: Colors.white54, fontSize: 10),
                        ),
                        const Spacer(),
                        Text(
                          'Rp 50.000',
                          style: GoogleFonts.inter(
                            color: Colors.white,
                            fontSize: 14,
                            fontWeight: FontWeight.bold,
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
      ),
    );
  }

  Widget _buildPlaceholder() {
    return Container(
      color: const Color(0xFF2A2A2A),
      child: const Icon(Icons.movie, color: Colors.white24, size: 40),
    );
  }

  Widget _buildShowtimePill(String time, {required bool isSelected}) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: isSelected ? const Color(0xFFE63946) : Colors.transparent,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: isSelected ? const Color(0xFFE63946) : Colors.white24,
        ),
      ),
      child: Text(
        time,
        style: GoogleFonts.inter(
          color: isSelected ? Colors.white : Colors.white70,
          fontSize: 10,
          fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
        ),
      ),
    );
  }

  Color _getRatingColor(String rating) {
    switch (rating) {
      case 'SU':
        return const Color(0xFF22C55E); // Green
      case '13+':
        return const Color(0xFF3B82F6); // Blue
      case '17+':
        return const Color(0xFFF97316); // Orange
      case '21+':
        return const Color(0xFFE63946); // Red
      default:
        return const Color(0xFF6B7280); // Grey
    }
  }
}
