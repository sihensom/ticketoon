import 'dart:typed_data';
import 'package:blue_thermal_printer/blue_thermal_printer.dart';
import 'package:esc_pos_utils/esc_pos_utils.dart';
import 'package:intl/intl.dart';

class ThermalPrinterService {
  final BlueThermalPrinter _printer = BlueThermalPrinter.instance;

  // Get list of bonded Bluetooth devices
  Future<List<BluetoothDevice>> getDevices() async {
    return await _printer.getBondedDevices();
  }

  // Connect to a Bluetooth device
  Future<bool> connect(BluetoothDevice device) async {
    try {
      await _printer.connect(device);
      return true;
    } catch (e) {
      return false;
    }
  }

  // Disconnect from device
  Future<void> disconnect() async {
    await _printer.disconnect();
  }

  // Check if printer is connected
  Future<bool> isConnected() async {
    return await _printer.isConnected ?? false;
  }

  // Print receipt for order
  Future<void> printReceipt({
    required String orderCode,
    required String filmTitle,
    required String studioName,
    required String showDate,
    required String showTime,
    required List<String> seats,
    required List<Map<String, dynamic>> foods,
    required double totalPrice,
    required String paymentMethod,
    required String cashierName,
  }) async {
    try {
      final profile = await CapabilityProfile.load();
      final generator = Generator(PaperSize.mm58, profile);
      List<int> bytes = [];

      // Header
      bytes += generator.text(
        'TICKETOON CINEMA',
        styles: const PosStyles(
          align: PosAlign.center,
          height: PosTextSize.size2,
          width: PosTextSize.size2,
        ),
      );

      bytes += generator.text(
        'Jl. Cinema No. 123',
        styles: const PosStyles(align: PosAlign.center),
      );

      bytes += generator.text(
        'Telp: (021) 12345678',
        styles: const PosStyles(align: PosAlign.center),
      );

      bytes += generator.hr();
      bytes += generator.emptyLines(1);

      // Order Info
      bytes += generator.text(
        'Order Code: $orderCode',
        styles: const PosStyles(
          align: PosAlign.center,
          bold: true,
        ),
      );

      bytes += generator.text(
        DateFormat('dd MMM yyyy HH:mm').format(DateTime.now()),
        styles: const PosStyles(align: PosAlign.center),
      );

      bytes += generator.emptyLines(1);
      bytes += generator.hr();

      // Film Details
      bytes += generator.text(
        'Film: $filmTitle',
        styles: const PosStyles(bold: true),
      );

      bytes += generator.text('Studio: $studioName');
      bytes += generator.text('Date: $showDate');
      bytes += generator.text('Time: $showTime');
      bytes += generator.emptyLines(1);

      // Seats
      bytes += generator.text(
        'Seats: ${seats.join(", ")}',
        styles: const PosStyles(bold: true),
      );

      bytes += generator.emptyLines(1);

      // Foods (if any)
      if (foods.isNotEmpty) {
        bytes += generator.text(
          'Food & Beverages:',
          styles: const PosStyles(bold: true),
        );

        for (var food in foods) {
          bytes += generator.text(
            '${food['name']} x${food['quantity']}',
          );
          bytes += generator.text(
            '  Rp ${NumberFormat('#,###').format(food['price'] * food['quantity'])}',
          );
        }

        bytes += generator.emptyLines(1);
      }

      bytes += generator.hr();

      // Total
      bytes += generator.row([
        PosColumn(
          text: 'TOTAL',
          width: 6,
          styles: const PosStyles(bold: true),
        ),
        PosColumn(
          text: 'Rp ${NumberFormat('#,###').format(totalPrice)}',
          width: 6,
          styles: const PosStyles(
            bold: true,
            align: PosAlign.right,
          ),
        ),
      ]);

      bytes += generator.text(
        'Payment: $paymentMethod',
        styles: const PosStyles(align: PosAlign.right),
      );

      bytes += generator.hr();
      bytes += generator.emptyLines(1);

      // Footer
      bytes += generator.text(
        'Thank you for your purchase!',
        styles: const PosStyles(align: PosAlign.center),
      );

      bytes += generator.text(
        'Enjoy the movie!',
        styles: const PosStyles(align: PosAlign.center),
      );

      bytes += generator.emptyLines(1);
      bytes += generator.text(
        'Cashier: $cashierName',
        styles: const PosStyles(
          align: PosAlign.center,
          height: PosTextSize.size1,
        ),
      );

      bytes += generator.emptyLines(2);
      bytes += generator.cut();

      // Send to printer
      await _printer.writeBytes(Uint8List.fromList(bytes));
    } catch (e) {
      throw Exception('Failed to print receipt: $e');
    }
  }

  // Test print
  Future<void> testPrint() async {
    try {
      final profile = await CapabilityProfile.load();
      final generator = Generator(PaperSize.mm58, profile);
      List<int> bytes = [];

      bytes += generator.text(
        'TICKETOON CINEMA',
        styles: const PosStyles(
          align: PosAlign.center,
          height: PosTextSize.size2,
          width: PosTextSize.size2,
        ),
      );

      bytes += generator.emptyLines(1);
      bytes += generator.text(
        'Test Print Successful!',
        styles: const PosStyles(align: PosAlign.center),
      );

      bytes += generator.text(
        DateFormat('dd MMM yyyy HH:mm').format(DateTime.now()),
        styles: const PosStyles(align: PosAlign.center),
      );

      bytes += generator.emptyLines(2);
      bytes += generator.cut();

      await _printer.writeBytes(Uint8List.fromList(bytes));
    } catch (e) {
      throw Exception('Failed to test print: $e');
    }
  }
}
