import 'package:flutter/material.dart';
import '../../services/api_service.dart';

class OrderDetailScreen extends StatefulWidget {
  final int orderId;

  const OrderDetailScreen({super.key, required this.orderId});

  @override
  State<OrderDetailScreen> createState() => _OrderDetailScreenState();
}

class _OrderDetailScreenState extends State<OrderDetailScreen> {
  final ApiService _apiService = ApiService();
  Map<String, dynamic>? _order;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadOrderDetail();
  }

  Future<void> _loadOrderDetail() async {
    try {
      final response = await _apiService.dio.get('/orders/${widget.orderId}');
      setState(() {
        _order = response.data['data'];
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Failed to load details')));
      }
    }
  }

  Future<void> _payOrder() async {
    try {
      setState(() => _isLoading = true);
      await _apiService.dio.patch('/orders/${widget.orderId}/pay',
          data: {'payment_method': 'cash'});
      await _loadOrderDetail(); // Refresh
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Order paid successfully')));
      }
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(const SnackBar(content: Text('Failed to pay order')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }
    if (_order == null) {
      return const Scaffold(body: Center(child: Text('Order not found')));
    }

    final showtime = _order!['showtime'];
    final film = showtime['film'];
    final studio = showtime['studio'];
    final seats = _order!['orderSeats'] as List;
    final foods = _order!['orderFoods'] as List;

    return Scaffold(
      appBar: AppBar(title: Text('Order ${_order!['order_code']}')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Status Banner
            Container(
              padding: const EdgeInsets.all(16),
              color: _order!['status'] == 'paid'
                  ? Colors.green[100]
                  : Colors.orange[100],
              child: Row(
                children: [
                  Icon(
                    _order!['status'] == 'paid'
                        ? Icons.check_circle
                        : Icons.pending,
                    color: _order!['status'] == 'paid'
                        ? Colors.green
                        : Colors.orange,
                  ),
                  const SizedBox(width: 16),
                  Text(
                    _order!['status'].toString().toUpperCase(),
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: _order!['status'] == 'paid'
                          ? Colors.green[800]
                          : Colors.orange[800],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Movie Info
            Text(film['title'],
                style:
                    const TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            Text(
                '${studio['name']} • ${DateTime.parse(showtime['show_time']).toString()}'),
            const Divider(height: 32),

            // Seats
            const Text('Tickets',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            ...seats.map((s) => Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                        'Seat ${s['seat']['row_label']}${s['seat']['seat_number']}'),
                    Text('Rp ${s['price']}'),
                  ],
                )),
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Total Tickets',
                    style: TextStyle(fontWeight: FontWeight.bold)),
                Text('Rp ${_order!['total_ticket_price']}',
                    style: const TextStyle(fontWeight: FontWeight.bold)),
              ],
            ),
            const Divider(height: 32),

            // Foods
            if (foods.isNotEmpty) ...[
              const Text('Food & Drinks',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              ...foods.map((f) => Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('${f['food']['name']} x${f['quantity']}'),
                      Text('Rp ${f['subtotal']}'),
                    ],
                  )),
              const SizedBox(height: 8),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Total Food',
                      style: TextStyle(fontWeight: FontWeight.bold)),
                  Text('Rp ${_order!['total_food_price']}',
                      style: const TextStyle(fontWeight: FontWeight.bold)),
                ],
              ),
              const Divider(height: 32),
            ],

            // Grand Total
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('GRAND TOTAL',
                    style:
                        TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                Text(
                  'Rp ${_order!['total_price']}',
                  style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: Theme.of(context).primaryColor),
                ),
              ],
            ),

            const SizedBox(height: 32),
            if (_order!['status'] == 'pending')
              ElevatedButton(
                onPressed: _payOrder,
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.green,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: const Text('Mark as Paid (Cash)'),
              ),

            const SizedBox(height: 16),
            // Print Button (Mock)
            OutlinedButton.icon(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Printing receipt...')));
              },
              icon: const Icon(Icons.print),
              label: const Text('Print Receipt'),
            ),
          ],
        ),
      ),
    );
  }
}
