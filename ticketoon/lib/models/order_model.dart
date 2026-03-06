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
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['id'],
      orderCode: json['order_code'],
      customerName: json['customer_name'] ?? 'Guest',
      totalPrice: double.parse(json['total_price'].toString()),
      paymentMethod: json['payment_method'] ?? '-',
      status: json['status'],
      createdAt: DateTime.parse(json['created_at']),
      filmTitle: json['showtime']['film']['title'],
      studioName: json['showtime']['studio']['name'],
      showTime: DateTime.parse(json['showtime']['show_time']),
    );
  }
}
