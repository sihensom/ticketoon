import 'film_model.dart';
import 'studio_model.dart';

class Showtime {
  final int id;
  final int filmId;
  final int studioId;
  final DateTime showDate;
  final DateTime showTime;
  final double price;
  final String status;
  final Film? film;
  final Studio? studio;

  Showtime({
    required this.id,
    required this.filmId,
    required this.studioId,
    required this.showDate,
    required this.showTime,
    required this.price,
    required this.status,
    this.film,
    this.studio,
  });

  factory Showtime.fromJson(Map<String, dynamic> json) {
    return Showtime(
      id: json['id'],
      filmId: json['film_id'],
      studioId: json['studio_id'],
      showDate: DateTime.parse(json['show_date']),
      showTime: DateTime.parse(json['show_time']),
      price: double.parse(json['price'].toString()),
      status: json['status'],
      film: json['film'] != null ? Film.fromJson(json['film']) : null,
      studio: json['studio'] != null ? Studio.fromJson(json['studio']) : null,
    );
  }
}
