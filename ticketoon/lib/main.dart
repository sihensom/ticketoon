import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:ticketoon/providers/auth_provider.dart';
import 'package:ticketoon/providers/notification_provider.dart';
import 'package:ticketoon/screen/login/login_screen.dart';
import 'package:ticketoon/screen/splashscreen/splashscreen.dart';
import 'package:ticketoon/screen/register/register_screen.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
        ChangeNotifierProvider(create: (_) => NotificationProvider()),
      ],
      child: MaterialApp(
        debugShowCheckedModeBanner: false,
        title: 'Ticketoon',
        theme: ThemeData(
          // Dark Color Scheme - Vibrant Red Accent
          colorScheme: const ColorScheme(
            brightness: Brightness.dark,
            primary: Color(0xFFE52B2B), // Vibrant Red
            onPrimary: Colors.white,
            primaryContainer: Color(0xFF7A0000),
            onPrimaryContainer: Colors.white,
            secondary: Color(0xFFFF5252), // Light Red
            onSecondary: Colors.white,
            secondaryContainer: Color(0xFF5C0000),
            onSecondaryContainer: Colors.white,
            tertiary: Color(0xFFFF8A80), // Soft Red/Pink
            onTertiary: Colors.white,
            tertiaryContainer: Color(0xFF4A0000),
            onTertiaryContainer: Colors.white,
            error: Color(0xFFCF6679),
            onError: Colors.black,
            surface: Color(0xFF1C1C1C), // Dark Grey Card
            onSurface: Colors.white,
            surfaceContainerHighest: Color(0xFF2A2A2A),
            outline: Color(0xFF3A3A3A),
          ),
          useMaterial3: true,
          scaffoldBackgroundColor:
              const Color(0xFF0A0A0A), // Very Dark Background

          // Typography with Google Fonts
          textTheme: GoogleFonts.interTextTheme(
            ThemeData(brightness: Brightness.dark).textTheme,
          ),

          // AppBar Theme
          appBarTheme: AppBarTheme(
            centerTitle: true,
            elevation: 0,
            backgroundColor: const Color(0xFF0A0A0A),
            foregroundColor: Colors.white,
            titleTextStyle: GoogleFonts.inter(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: Colors.white,
            ),
          ),

          // Card Theme
          cardTheme: const CardThemeData(
            elevation: 4,
            color: Color(0xFF1C1C1C), // Dark Grey
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.all(Radius.circular(16)),
            ),
            clipBehavior: Clip.antiAlias,
          ),

          // Input Decoration Theme
          inputDecorationTheme: InputDecorationTheme(
            filled: true,
            fillColor: const Color(0xFF1C1C1C),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide.none,
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: Color(0xFF3A3A3A), width: 1),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: Color(0xFFE52B2B), width: 2),
            ),
            errorBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: Color(0xFFCF6679), width: 1),
            ),
            focusedErrorBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: Color(0xFFCF6679), width: 2),
            ),
            hintStyle: const TextStyle(color: Color(0xFF6B6B6B)),
            labelStyle: const TextStyle(color: Color(0xFF9E9E9E)),
            prefixIconColor: const Color(0xFF9E9E9E),
            suffixIconColor: const Color(0xFF9E9E9E),
            contentPadding:
                const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
          ),

          // Elevated Button Theme
          elevatedButtonTheme: ElevatedButtonThemeData(
            style: ElevatedButton.styleFrom(
              elevation: 0,
              backgroundColor: const Color(0xFFE52B2B),
              foregroundColor: Colors.white,
              disabledBackgroundColor: const Color(0xFF3A3A3A),
              disabledForegroundColor: const Color(0xFF6B6B6B),
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
              ),
              textStyle: GoogleFonts.inter(
                fontSize: 16,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),

          // Text Button Theme
          textButtonTheme: TextButtonThemeData(
            style: TextButton.styleFrom(
              foregroundColor: const Color(0xFFE52B2B),
              textStyle: GoogleFonts.inter(
                fontSize: 14,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),

          // Outlined Button Theme
          outlinedButtonTheme: OutlinedButtonThemeData(
            style: OutlinedButton.styleFrom(
              foregroundColor: const Color(0xFFE52B2B),
              side: const BorderSide(color: Color(0xFFE52B2B), width: 1.5),
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
              ),
              textStyle: GoogleFonts.inter(
                fontSize: 16,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),

          // Floating Action Button Theme
          floatingActionButtonTheme: const FloatingActionButtonThemeData(
            elevation: 4,
            backgroundColor: Color(0xFFE52B2B),
            foregroundColor: Colors.white,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.all(Radius.circular(16)),
            ),
          ),

          // Bottom Navigation Bar Theme
          bottomNavigationBarTheme: BottomNavigationBarThemeData(
            backgroundColor: const Color(0xFF111111),
            selectedItemColor: const Color(0xFFE52B2B),
            unselectedItemColor: const Color(0xFF6B6B6B),
            selectedLabelStyle: GoogleFonts.inter(
              fontSize: 12,
              fontWeight: FontWeight.w600,
            ),
            unselectedLabelStyle: GoogleFonts.inter(
              fontSize: 12,
              fontWeight: FontWeight.w400,
            ),
            type: BottomNavigationBarType.fixed,
            elevation: 8,
          ),

          // Navigation Bar Theme (Material 3)
          navigationBarTheme: NavigationBarThemeData(
            backgroundColor: const Color(0xFF111111),
            indicatorColor: const Color(0xFFE52B2B).withValues(alpha: 0.2),
            iconTheme: WidgetStateProperty.resolveWith((states) {
              if (states.contains(WidgetState.selected)) {
                return const IconThemeData(color: Color(0xFFE52B2B));
              }
              return const IconThemeData(color: Color(0xFF6B6B6B));
            }),
            labelTextStyle: WidgetStateProperty.resolveWith((states) {
              if (states.contains(WidgetState.selected)) {
                return GoogleFonts.inter(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  color: const Color(0xFFE52B2B),
                );
              }
              return GoogleFonts.inter(
                fontSize: 12,
                fontWeight: FontWeight.w400,
                color: const Color(0xFF6B6B6B),
              );
            }),
          ),

          // Divider Theme
          dividerTheme: const DividerThemeData(
            color: Color(0xFF2A2A2A),
            thickness: 1,
          ),

          // Icon Theme
          iconTheme: const IconThemeData(
            color: Colors.white,
          ),

          // List Tile Theme
          listTileTheme: const ListTileThemeData(
            textColor: Colors.white,
            iconColor: Color(0xFF9E9E9E),
            tileColor: Color(0xFF1C1C1C),
          ),

          // Chip Theme
          chipTheme: ChipThemeData(
            backgroundColor: const Color(0xFF1C1C1C),
            selectedColor: const Color(0xFFE52B2B),
            labelStyle: GoogleFonts.inter(
              fontSize: 13,
              color: Colors.white,
            ),
            side: const BorderSide(color: Color(0xFF3A3A3A)),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(8),
            ),
          ),

          // Switch Theme
          switchTheme: SwitchThemeData(
            thumbColor: WidgetStateProperty.resolveWith((states) {
              if (states.contains(WidgetState.selected)) {
                return const Color(0xFFE52B2B);
              }
              return const Color(0xFF6B6B6B);
            }),
            trackColor: WidgetStateProperty.resolveWith((states) {
              if (states.contains(WidgetState.selected)) {
                return const Color(0xFFE52B2B).withValues(alpha: 0.4);
              }
              return const Color(0xFF3A3A3A);
            }),
          ),
        ),
        home: const SplashScreen(),
        routes: {
          '/login': (context) => const LoginScreen(),
          '/register': (context) => const RegisterScreen(),
        },
      ),
    );
  }
}
