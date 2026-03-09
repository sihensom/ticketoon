class Order {
  final int id;
  final String orderCode;
  final String customerName;
  final double totalPrice;
  final String paymentMethod;
  final String status;
  final DateTime createdAt;
  final String filmTitle;
  final String studioName;
  final DateTime showTime;
  final String? showtimeDate;
  final String? showtimeTime;
  final List<String> seats;
  final double totalAmount;

  String get filmName => filmTitle;

  Order({
    required this.id,
    required this.orderCode,
    required this.customerName,
    required this.totalPrice,
    required this.paymentMethod,
    required this.status,
    required this.createdAt,
    required this.filmTitle,
    required this.studioName,
    required this.showTime,
    this.showtimeDate,
    this.showtimeTime,
    this.seats = const [],
    double? totalAmount,
  }) : totalAmount = totalAmount ?? totalPrice;

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['id'],
      orderCode: json['order_code'],
      customerName: json['customer_name'] ?? 'Guest',
      totalPrice: double.parse(json['total_price'].toString()),
      paymentMethod: json['payment_method'] ?? '-',
      status: json['status'],
      createdAt: DateTime.parse(json['created_at']),
      filmTitle: json['showtime']?['film']?['title'] ?? json['film_title'] ?? 'Film',
      studioName: json['showtime']?['studio']?['name'] ?? json['studio_name'] ?? 'Studio',
      showTime: json['showtime'] != null 
          ? DateTime.parse(json['showtime']['show_time'])
          : (json['show_time'] != null ? DateTime.parse(json['show_time']) : DateTime.now()),
      showtimeDate: json['showtime_date'],
      showtimeTime: json['showtime_time'],
      seats: json['seats'] != null 
          ? List<String>.from(json['seats']) 
          : (json['seats'] != null ? List<String>.from(json['seats']) : []),
      totalAmount: double.parse(json['total_amount']?.toString() ?? json['total_price']?.toString() ?? '0'),
    );
  }
}
