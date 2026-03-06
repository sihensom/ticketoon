import 'package:flutter/material.dart';

class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final PageController _pageController = PageController();
  int _currentPage = 0;

  final List<Map<String, String>> _onboardingData = [
    {
      "title": "Memesan Tiket Film Secara Online",
      "image": "assets/image/onboarding1.png",
    },
    {
      "title": "Booking Kursi Sesuai Yang Kamu Inginkan",
      "image": "assets/image/onboarding2.png",
    },
    {
      "title": "Dan Pesan Makanan Dan Minumanmu",
      "image": "assets/image/onboarding3.png",
    },
    {
      "title": "Dan Bayar Di Tempat Atau Secara Digital",
      "image":
          "assets/image/onboarding5.png", // Pastikan ini adalah nama gambar yang benar
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFFF5F5D5), // Warna background sesuai desain
      body: Column(
        children: [
          Align(
            alignment: Alignment.topRight,
            child: TextButton(
              onPressed: () {
                // Aksi untuk tombol skip
                _pageController.jumpToPage(_onboardingData.length - 1);
              },
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    "Skip",
                    style: TextStyle(
                      color: Colors.black, // Warna font hitam
                      fontSize: 16,
                    ),
                  ),
                  Icon(
                    Icons.arrow_forward,
                    color: Colors.black, // Warna icon hitam
                  ),
                ],
              ),
            ),
          ),
          Expanded(
            child: PageView.builder(
              controller: _pageController,
              onPageChanged: (index) {
                setState(() {
                  _currentPage = index;
                });
              },
              itemCount: _onboardingData.length,
              itemBuilder: (context, index) {
                return Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 20.0),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Image.asset(
                        _onboardingData[index]["image"]!,
                        height: 250,
                      ),
                      SizedBox(height: 20),
                      Text(
                        _onboardingData[index]["title"]!,
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.bold,
                          color: Colors.black, // Warna teks hitam
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: List.generate(
              _onboardingData.length,
              (index) => buildDot(index),
            ),
          ),
          SizedBox(height: 20),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (_currentPage > 0)
                ElevatedButton(
                  onPressed: () {
                    _pageController.previousPage(
                      duration: Duration(milliseconds: 300),
                      curve: Curves.easeInOut,
                    );
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.grey, // Warna tombol back abu-abu
                  ),
                  child: Text(
                    "Back",
                    style: TextStyle(
                      color: Colors.white,
                    ),
                  ),
                ),
              SizedBox(width: 20),
              ElevatedButton(
                onPressed: () {
                  if (_currentPage == _onboardingData.length - 1) {
                    // Aksi jika sudah di halaman terakhir
                    debugPrint("Finish onboarding");
                  } else {
                    _pageController.nextPage(
                      duration: Duration(milliseconds: 300),
                      curve: Curves.easeInOut,
                    );
                  }
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: Color(0xFF6FCF97), // Warna tombol hijau
                ),
                child: Text(
                  _currentPage == _onboardingData.length - 1 ? "Start" : "Next",
                  style: TextStyle(
                    color: Colors.white, // Warna teks tombol putih
                  ),
                ),
              ),
            ],
          ),
          SizedBox(height: 20),
        ],
      ),
    );
  }

  Widget buildDot(int index) {
    return AnimatedContainer(
      duration: Duration(milliseconds: 300),
      margin: EdgeInsets.symmetric(horizontal: 5),
      height: 10,
      width: _currentPage == index ? 20 : 10,
      decoration: BoxDecoration(
        color: _currentPage == index ? Color(0xFF6FCF97) : Colors.grey,
        borderRadius: BorderRadius.circular(5),
      ),
    );
  }
}
