class Seat {
  final int id;
  final String rowLabel;
  final int seatNumber;
  final String status; // 'available', 'booked', 'selected' (client only)

  Seat({
    required this.id,
    required this.rowLabel,
    required this.seatNumber,
    required this.status,
  });

  factory Seat.fromJson(Map<String, dynamic> json) {
    return Seat(
      id: json['id'],
      rowLabel: json['row_label'],
      seatNumber: json['seat_number'],
      status: json['status'] ?? 'available',
    );
  }

  Seat copyWith({String? status}) {
    return Seat(
      id: id,
      rowLabel: rowLabel,
      seatNumber: seatNumber,
      status: status ?? this.status,
    );
  }
}
