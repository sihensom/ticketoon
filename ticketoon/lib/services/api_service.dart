import 'package:dio/dio.dart';
import 'package:ticketoon/config/api_config.dart';

class ApiService {
  static final ApiService _instance = ApiService._internal();
  String? _token;
  late Dio _dio;

  factory ApiService() {
    return _instance;
  }

  ApiService._internal() {
    _dio = Dio(BaseOptions(
      baseUrl: ApiConfig.baseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 10),
      headers: {'Content-Type': 'application/json'},
    ));

    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        if (_token != null) {
          options.headers['Authorization'] = 'Bearer $_token';
        }
        return handler.next(options);
      },
      onError: (DioException e, handler) {
        // Handle global errors (401, etc.)
        if (e.response?.statusCode == 401) {
          // Token expired or invalid
        }
        return handler.next(e);
      },
    ));
  }

  void setToken(String? token) {
    _token = token;
    // Also set directly in options for redundancy
    if (token != null) {
      _dio.options.headers['Authorization'] = 'Bearer $token';
    } else {
      _dio.options.headers.remove('Authorization');
    }
  }

  Dio get dio => _dio;

  Future<Response> login(String email, String password) async {
    return await _dio.post('/auth/login', data: {
      'email': email,
      'password': password,
    });
  }

  Future<Response> register(String name, String email, String password) async {
    return await _dio.post('/auth/register', data: {
      'name': name,
      'email': email,
      'password': password,
    });
  }

  Future<Response> getSettings() async {
    return await _dio.get('/settings');
  }

  Future<Response> getOrders() async {
    return await _dio.get('/orders');
  }

  Future<Response> uploadPaymentProof(int orderId, String filePath) async {
    final formData = FormData.fromMap({
      'payment_proof': await MultipartFile.fromFile(filePath),
    });
    return await _dio.post('/orders/$orderId/payment-proof', data: formData);
  }

  Future<Response> verifyPayment(int orderId) async {
    return await _dio.post('/orders/$orderId/verify');
  }

  Future<Response> rejectPayment(int orderId) async {
    return await _dio.post('/orders/$orderId/reject');
  }
}
