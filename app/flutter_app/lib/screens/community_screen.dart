import 'package:flutter/material.dart';
import '../services/supabase_service.dart';
import '../theme/azhar_theme.dart';

class CommunityScreen extends StatefulWidget {
  const CommunityScreen({super.key});

  @override
  State<CommunityScreen> createState() => _CommunityScreenState();
}

class _CommunityScreenState extends State<CommunityScreen> {
  late Future<List<Map<String, dynamic>>> _future = SupabaseService.instance.fetchPosts();

  void _refresh() => setState(() => _future = SupabaseService.instance.fetchPosts());

  Future<void> _showNewPostDialog() async {
    if (!SupabaseService.instance.isSignedIn) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('سجّل دخولك من تبويب ملفي لنشر منشور.')),
      );
      return;
    }
    final titleCtrl = TextEditingController();
    final bodyCtrl = TextEditingController();
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('منشور جديد'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(controller: titleCtrl, decoration: const InputDecoration(labelText: 'عنوان مختصر (اختياري)')),
            const SizedBox(height: 8),
            TextField(controller: bodyCtrl, maxLines: 4, decoration: const InputDecoration(labelText: 'اكتب سؤالك أو مشاركتك...')),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('إلغاء')),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: AzharColors.burgundy),
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('نشر'),
          ),
        ],
      ),
    );
    final title = titleCtrl.text.trim();
    final body = bodyCtrl.text.trim();
    titleCtrl.dispose();
    bodyCtrl.dispose();

    if (ok == true) {
      if (body.isEmpty) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('اكتب نص المنشور الأول قبل النشر.')),
          );
        }
        return;
      }
      try {
        await SupabaseService.instance.createPost(title: title, body: body);
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('تم نشر المنشور بنجاح!')),
          );
        }
        _refresh();
      } catch (_) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('تعذّر نشر المنشور حاليًا، تأكد من الاتصال بالإنترنت.')),
          );
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: AzharColors.burgundy,
        foregroundColor: Colors.white,
        onPressed: _showNewPostDialog,
        icon: const Icon(Icons.edit_outlined),
        label: const Text('نشر'),
      ),
      body: RefreshIndicator(
        onRefresh: () async => _refresh(),
        child: FutureBuilder<List<Map<String, dynamic>>>(
          future: _future,
          builder: (context, snap) {
            if (snap.connectionState == ConnectionState.waiting) {
              return const Center(child: CircularProgressIndicator());
            }
            if (snap.hasError) {
              return const Center(child: Text('تعذّر تحميل المنشورات حاليًا.'));
            }
            final posts = snap.data ?? [];
            if (posts.isEmpty) {
              return const Center(child: Text('لا توجد منشورات بعد. كن أول من يشارك!'));
            }
            return ListView.builder(
              padding: const EdgeInsets.fromLTRB(14, 14, 14, 88),
              itemCount: posts.length,
              itemBuilder: (context, i) {
                final p = posts[i];
                final profile = p['profiles'] as Map<String, dynamic>?;
                final author = profile?['nickname'] ?? profile?['full_name'] ?? 'طالب أزهري';
                return Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(author.toString(), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                            Text(p['category']?.toString() ?? 'عام', style: const TextStyle(fontSize: 11, color: AzharColors.gold)),
                          ],
                        ),
                        if ((p['title']?.toString() ?? '').isNotEmpty) ...[
                          const SizedBox(height: 6),
                          Text(p['title'].toString(), style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
                        ],
                        const SizedBox(height: 6),
                        Text(p['body']?.toString() ?? '', style: const TextStyle(height: 1.5)),
                      ],
                    ),
                  ),
                );
              },
            );
          },
        ),
      ),
    );
  }
}
