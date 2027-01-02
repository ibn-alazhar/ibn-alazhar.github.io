import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/supabase_service.dart';
import '../theme/azhar_theme.dart';

class BooksScreen extends StatefulWidget {
  const BooksScreen({super.key});

  @override
  State<BooksScreen> createState() => _BooksScreenState();
}

class _BooksScreenState extends State<BooksScreen> {
  int? _yearFilter;
  late Future<List<Map<String, dynamic>>> _future = SupabaseService.instance.fetchBooks();

  void _reload(int? year) {
    setState(() {
      _yearFilter = year;
      _future = SupabaseService.instance.fetchBooks(year: year);
    });
  }

  Future<void> _openPdf(String url) async {
    if (url.trim().isEmpty) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('رابط هذا الكتاب غير متاح حاليًا.')),
        );
      }
      return;
    }
    try {
      final uri = Uri.parse(url);
      final ok = await launchUrl(uri, mode: LaunchMode.externalApplication);
      if (!ok && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('تعذّر فتح ملف PDF على هذا الجهاز.')),
        );
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('رابط الكتاب غير صالح أو لا يوجد تطبيق لفتحه.')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.all(12),
          child: Row(
            children: [
              for (final y in [null, 1, 2, 3, 4])
                Padding(
                  padding: const EdgeInsets.only(left: 6),
                  child: ChoiceChip(
                    label: Text(y == null ? 'كل الفرق' : 'الفرقة $y'),
                    selected: _yearFilter == y,
                    onSelected: (_) => _reload(y),
                  ),
                ),
            ],
          ),
        ),
        Expanded(
          child: FutureBuilder<List<Map<String, dynamic>>>(
            future: _future,
            builder: (context, snap) {
              if (snap.connectionState == ConnectionState.waiting) {
                return const Center(child: CircularProgressIndicator());
              }
              if (snap.hasError) {
                return const Center(child: Text('تعذّر تحميل الكتب، تأكد من الاتصال بالإنترنت.'));
              }
              final books = snap.data ?? [];
              if (books.isEmpty) {
                return const Center(child: Text('لا توجد كتب منشورة في هذه الفرقة حاليًا.'));
              }
              return ListView.builder(
                padding: const EdgeInsets.symmetric(horizontal: 14),
                itemCount: books.length,
                itemBuilder: (context, i) {
                  final b = books[i];
                  final url = SupabaseService.instance.publicPdfUrl(
                    b['storage_path']?.toString() ?? '',
                    b['public_url']?.toString(),
                  );
                  return Card(
                    margin: const EdgeInsets.only(bottom: 10),
                    child: ListTile(
                      leading: const CircleAvatar(
                        backgroundColor: AzharColors.burgundy,
                        child: Icon(Icons.picture_as_pdf_outlined, color: Colors.white),
                      ),
                      title: Text(b['title']?.toString() ?? 'كتاب', style: const TextStyle(fontWeight: FontWeight.w700)),
                      subtitle: Text('الفرقة ${b['academic_year'] ?? 1}${b['page_count'] != null ? ' · ${b['page_count']} صفحة' : ''}'),
                      trailing: IconButton(
                        tooltip: 'فتح / تحميل PDF',
                        onPressed: () => _openPdf(url),
                        icon: const Icon(Icons.open_in_new),
                      ),
                    ),
                  );
                },
              );
            },
          ),
        ),
      ],
    );
  }
}
