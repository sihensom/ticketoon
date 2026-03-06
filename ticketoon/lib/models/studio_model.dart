class Studio {
  final int id;
  final String name;
  final int totalRows;
  final int seatsPerRow;
  final int totalSeats;

  Studio({
    required this.id,
    required this.name,
    required this.totalRows,
    required this.seatsPerRow,
    required this.totalSeats,
  });

  factory Studio.fromJson(Map<String, dynamic> json) {
    return Studio(
      id: json['id'],
      name: json['name'],
      totalRows: json['total_rows'],
      seatsPerRow: json['seats_per_row'],
      totalSeats: json['total_seats'],
    );
  }
}
