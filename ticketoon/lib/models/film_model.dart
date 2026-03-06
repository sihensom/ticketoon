class Film {
  final int id;
  final String title;
  final String? synopsis;
  final String? genre;
  final String? posterUrl;
  final int duration;
  final String rating;

  Film({
    required this.id,
    required this.title,
    this.synopsis,
    this.genre,
    this.posterUrl,
    required this.duration,
    required this.rating,
  });

  factory Film.fromJson(Map<String, dynamic> json) {
    return Film(
      id: json['id'],
      title: json['title'],
      synopsis: json['synopsis'],
      genre: json['genre'],
      posterUrl: json['poster_url'],
      duration: json['duration'],
      rating: json['rating'],
    );
  }
}
